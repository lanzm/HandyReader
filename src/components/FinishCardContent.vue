<script setup lang="ts">
import type { Story } from "@/types/reader";
import BookCover from "@/components/BookCover.vue";

interface Props {
  story: Story;
  displayAuthor: string;
  readCount: number;
  totalParagraphs: number;
  isPreview?: boolean;
}

withDefaults(defineProps<Props>(), {
  isPreview: false,
});

const emit = defineEmits<{
  (e: "go-to-bookshelf"): void;
}>();
</script>

<template>
  <view class="finish-card-view px-6 flex-1 flex flex-col justify-between">
    <!-- 核心内容区：大尺寸 3D 实体书封与典雅书名，充裕留白 -->
    <view class="finish-body flex-1 flex flex-col items-center justify-center">
      <view class="finish-cover-box">
        <BookCover :story="story" size="lg" />
      </view>

      <text class="finish-title-zh">《{{ story.titleZh }}》</text>
      <text class="finish-title-en">{{ story.title }} · {{ displayAuthor }}</text>

      <view class="finish-stats-line">
        <text class="finish-celebrate-mark">🎉</text>
        <text class="finish-stats-text">
          {{ readCount > 1 ? `已完成第 ${readCount} 遍精读` : '全篇精读完成' }} · {{ story.wordCount }} 词 · {{ totalParagraphs }} 段落
        </text>
        <text class="finish-celebrate-mark">🎉</text>
      </view>
    </view>

    <!-- 底部固定操作栏：双主并排（分享好友 + 挑选新书） -->
    <view class="finish-footer w-full pb-1">
      <view
        class="finish-btn-row flex gap-2.5 w-full"
        :class="{ 'pointer-events-none': isPreview }"
      >
        <view v-if="isPreview" class="card-btn-half btn-primary flex-1">
          分享给好友
        </view>
        <button v-else open-type="share" class="card-btn-half btn-primary flex-1">
          分享给好友
        </button>

        <view
          v-if="isPreview"
          class="card-btn-half btn-secondary flex-1"
        >
          挑选新书 ›
        </view>
        <view
          v-else
          class="card-btn-half btn-secondary flex-1"
          @tap.stop="emit('go-to-bookshelf')"
        >
          挑选新书 ›
        </view>
      </view>
    </view>
  </view>
</template>

<style>
:host {
  flex: 1;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>

<style scoped>
.finish-card-view {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
}

.finish-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 0 64px 0;
}

.finish-cover-box {
  margin-bottom: 22px;
  filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.22));
  transition: transform 0.2s;
}

.finish-title-zh {
  font-size: 20px;
  font-weight: 700;
  color: var(--ej-text-primary);
  letter-spacing: 0.5px;
  margin-bottom: 6px;
  text-align: center;
}

.finish-title-en {
  font-size: 13px;
  font-style: italic;
  font-family: Georgia, "Times New Roman", serif;
  color: var(--ej-text-secondary);
  margin-bottom: 14px;
  text-align: center;
  max-width: 90%;
}

.finish-stats-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--ej-text-secondary);
  letter-spacing: 0.3px;
  font-weight: 500;
  text-align: center;
}

.finish-celebrate-mark {
  font-size: 13px;
  line-height: 1;
}

.finish-footer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  padding-bottom: 4px;
}

.finish-btn-row {
  display: flex;
  gap: 10px;
  width: 100%;
}

.card-btn-half {
  flex: 1;
  height: 44px;
  border-radius: 12px;
  font-size: 14.5px;
  font-weight: 700;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.card-btn-half:active {
  transform: scale(0.985);
}

.btn-primary {
  color: #FFFFFF;
  background-color: var(--ej-color-brand);
}

.btn-primary:active {
  background-color: var(--ej-color-brand-active);
}

.btn-secondary {
  color: var(--ej-text-secondary);
  background-color: var(--ej-bg-pill);
  border: 1px solid var(--ej-border);
}

.btn-secondary:active {
  background-color: var(--ej-bg-sub);
}

/* 微信原生分享按钮对齐 card-btn-half */
button.card-btn-half {
  margin: 0;
  padding: 0;
  border: none;
  outline: none;
  line-height: normal;
}
button.card-btn-half::after {
  border: none;
}
</style>
