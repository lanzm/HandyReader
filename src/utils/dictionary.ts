/**
 * dictionary.ts - 单词简明与全量释义服务
 *
 * 方案 3A 核心实现：
 * 1. 优先调用有道全量 EC 简明词典接口（带 ec 字典轻量过滤，单次请求包仅 ~1KB，全量无删减）。
 * 2. 分词性完整呈现（如 n. / v. / adj. / int.），彻底消除末尾半截式的 "..." 截断。
 * 3. 降级备用：若全量接口无返回或网络受限，自动无缝回退至轻量 Suggest 接口并剔除残留省略号。
 * 4. 本地双层缓存（内存 Map + 本地 Storage 限制 1000 词），高频查词 < 1ms 即刻渲染。
 */

export interface YoudaoSuggestEntry {
  entry: string;
  explain: string;
}

export interface YoudaoSuggestData {
  entries?: YoudaoSuggestEntry[];
  query?: string;
  language?: string;
  type?: string;
}

export interface YoudaoSuggestResult {
  code: number;
  msg: string;
}

export interface YoudaoSuggestResponse {
  result?: YoudaoSuggestResult;
  data?: YoudaoSuggestData;
}

const DICT_CACHE_STORAGE_KEY = "handy_reader_dict_cache_v2";
const MAX_DICT_CACHE_SIZE = 1000;

// 内存二级缓存（按访问顺序维护真正的 LRU），提升同会话高频查词速度
const memoryDictCache = new Map<string, string>();
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function loadStorageCache(): Record<string, string> {
  try {
    const raw = uni.getStorageSync(DICT_CACHE_STORAGE_KEY);
    return typeof raw === "object" && raw !== null ? (raw as Record<string, string>) : {};
  } catch {
    return {};
  }
}

// 初始化时预热内存缓存
try {
  const diskCache = loadStorageCache();
  for (const [key, value] of Object.entries(diskCache)) {
    if (typeof value === "string") {
      memoryDictCache.set(key.toLowerCase(), value);
    }
  }
} catch {
  // ignore
}

function flushDiskCache(): void {
  try {
    const obj: Record<string, string> = {};
    memoryDictCache.forEach((value, key) => {
      obj[key] = value;
    });
    uni.setStorageSync(DICT_CACHE_STORAGE_KEY, obj);
  } catch (error) {
    console.warn("[Dictionary] Failed to persist cache:", error);
  }
}

function schedulePersistCache(): void {
  if (persistTimer) {
    clearTimeout(persistTimer);
  }
  persistTimer = setTimeout(() => {
    persistTimer = null;
    flushDiskCache();
  }, 500);
}

function setCacheWithLRU(word: string, explain: string): void {
  const key = word.toLowerCase();
  if (memoryDictCache.has(key)) {
    memoryDictCache.delete(key);
  } else if (memoryDictCache.size >= MAX_DICT_CACHE_SIZE) {
    const oldestKey = memoryDictCache.keys().next().value;
    if (oldestKey !== undefined) {
      memoryDictCache.delete(oldestKey);
    }
  }
  memoryDictCache.set(key, explain);
  schedulePersistCache();
}

/**
 * 同步检查内存缓存中是否已有该词释义（命中时顺便更新 LRU 活跃度）
 */
export function getCachedMeaning(word: string): string | null {
  const normalized = word.trim().toLowerCase();
  const cached = memoryDictCache.get(normalized);
  if (cached !== undefined) {
    memoryDictCache.delete(normalized);
    memoryDictCache.set(normalized, cached);
    return cached;
  }
  return null;
}

export interface YoudaoEcTrItem {
  tr?: Array<{ l?: { i?: string[] } }>;
}

export interface YoudaoEcResponse {
  ec?: {
    word?: Array<{
      trs?: YoudaoEcTrItem[];
    }>;
  };
}

/**
 * 方案 3A 主引擎：发起有道全量 EC 简明词典接口请求 (dicts=[["ec"]])
 * 返回各词性独立分行的完整释义，彻底无省略号截断
 */
function fetchFromYoudaoEc(word: string): Promise<string | null> {
  return new Promise((resolve) => {
    uni.request({
      url: "https://dict.youdao.com/jsonapi",
      method: "GET",
      data: {
        dicts: JSON.stringify({ count: 99, dicts: [["ec"]] }),
        q: word,
      },
      timeout: 4500,
      success: (res) => {
        try {
          const data = res.data as YoudaoEcResponse | undefined;
          const trs = data?.ec?.word?.[0]?.trs;
          if (Array.isArray(trs) && trs.length > 0) {
            const lines = trs
              .map((t) => t?.tr?.[0]?.l?.i?.[0])
              .filter((line): line is string => Boolean(line));
            if (lines.length > 0) {
              resolve(lines.join("\n"));
              return;
            }
          }
        } catch (e) {
          console.warn("[Dictionary] parse EC data error:", e);
        }
        resolve(null);
      },
      fail: () => {
        resolve(null);
      },
    });
  });
}

/**
 * 备用降级引擎：发起有道免密公开 Suggest 接口请求
 */
function fetchFromYoudaoSuggest(word: string): Promise<string | null> {
  return new Promise((resolve) => {
    uni.request({
      url: "https://dict.youdao.com/suggest",
      method: "GET",
      data: {
        num: 1,
        doctype: "json",
        q: word,
      },
      timeout: 4500,
      success: (res) => {
        const responseData = res.data as YoudaoSuggestResponse | undefined;
        const entries = responseData?.data?.entries;
        if (Array.isArray(entries) && entries.length > 0) {
          const rawExplain = entries[0]?.explain ?? "";
          if (rawExplain) {
            resolve(rawExplain);
            return;
          }
        }
        resolve(null);
      },
      fail: (err) => {
        console.warn("[Dictionary] Query suggest failed:", err);
        resolve(null);
      },
    });
  });
}

/**
 * 异步查询普通单词的中文释义 (方案 3A 双层检索 + 全量无截断展示)
 */
export async function fetchWordMeaning(word: string): Promise<string | null> {
  const normalized = word.trim().toLowerCase();
  if (!normalized) return null;

  // 1. 优先读取内存缓存
  const cached = getCachedMeaning(normalized);
  if (cached !== null) {
    return cached;
  }

  // 2. 优先发起有道全量 EC 简明词典接口请求 (全量无截断，分词性分行)
  try {
    const fullMeaning = await fetchFromYoudaoEc(normalized);
    if (fullMeaning) {
      setCacheWithLRU(normalized, fullMeaning);
      return fullMeaning;
    }
  } catch (e) {
    console.warn("[Dictionary] fetchFromYoudaoEc exception, fallback to suggest:", e);
  }

  // 3. 降级备用：走轻量 Suggest 接口并剔除尾部可能存在的未尽省略号
  try {
    const fallbackMeaning = await fetchFromYoudaoSuggest(normalized);
    if (fallbackMeaning) {
      const cleanMeaning = fallbackMeaning.replace(/(?:\.\.\.|…)+$/g, "").trim();
      setCacheWithLRU(normalized, cleanMeaning);
      return cleanMeaning;
    }
  } catch (e) {
    console.warn("[Dictionary] fetchFromYoudaoSuggest exception:", e);
  }

  return null;
}
