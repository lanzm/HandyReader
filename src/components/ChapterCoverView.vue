<script setup lang="ts">
import type { Paragraph } from "@/types/reader";

interface Props {
  paragraph: Paragraph;
}

defineProps<Props>();
</script>

<template>
  <view class="chapter-cover-view">
    <view v-if="paragraph.chapterNum || paragraph.tagline" class="chapter-badge">
      {{ paragraph.chapterNum || paragraph.tagline }}
    </view>
    <text class="chapter-title-en">
      {{ paragraph.titleEn || paragraph.chapterTitleEn || paragraph.en }}
    </text>
    <view class="chapter-decor-line" />
    <text class="chapter-title-zh">
      {{ paragraph.titleZh ? `《${paragraph.titleZh}》` : (paragraph.chapterTitleZh || paragraph.zh) }}
    </text>
    <text v-if="paragraph.author" class="chapter-author">
      {{ paragraph.author }}
    </text>
  </view>
</template>

<style>
:host {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
}
</style>

<style scoped>
.chapter-cover-view {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 48rpx;
  box-sizing: border-box;
}

.chapter-badge {
  font-family: ui-monospace, monospace;
  font-size: 26rpx;
  font-weight: 700;
  letter-spacing: 6rpx;
  text-transform: uppercase;
  color: var(--ej-text-secondary);
  opacity: 0.85;
  margin-bottom: 24rpx;
}

.chapter-title-en {
  font-family: "Noto Serif SC", Georgia, "Times New Roman", serif;
  font-size: 44rpx;
  font-weight: 700;
  color: var(--ej-text-primary);
  line-height: 1.35;
  margin-bottom: 32rpx;
  max-width: 90%;
  word-break: break-word;
}

.chapter-decor-line {
  width: 96rpx;
  height: 2rpx;
  background-color: var(--ej-border, #E7E4DC);
  margin-bottom: 32rpx;
  opacity: 0.8;
}

.chapter-title-zh {
  font-family: "Noto Serif SC", "Songti SC", STSong, serif;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ej-text-secondary);
  letter-spacing: 1rpx;
  max-width: 90%;
}

.chapter-author {
  font-family: "Noto Serif SC", "Songti SC", STSong, serif;
  font-size: 26rpx;
  color: var(--ej-text-secondary);
  opacity: 0.75;
  margin-top: 18rpx;
  letter-spacing: 0.5rpx;
}
</style>
