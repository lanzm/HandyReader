<script setup lang="ts">
interface Props {
  paragraphIndex: number;
  totalParagraphs: number;
  percent: number;
  remainingText: string;
}

defineProps<Props>();
</script>

<template>
  <view class="reading-progress-block">
    <view class="progress-meta-row flex justify-between items-center mb-1.5">
      <text class="progress-label-index">段落 {{ paragraphIndex }} / {{ totalParagraphs }}</text>
      <text class="progress-label-percent">{{ percent }}% · {{ remainingText }}</text>
    </view>
    <view class="progress-track">
      <view class="progress-fill" :style="{ width: percent + '%' }" />
    </view>
  </view>
</template>

<style>
:host {
  display: block;
  width: 100%;
}
</style>

<style scoped>
.reading-progress-block {
  width: 100%;
  margin-bottom: 12px;
}

.progress-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  line-height: 1.2;
}

.progress-label-index {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ej-text-secondary);
  letter-spacing: 0.3px;
}

.progress-label-percent {
  font-size: 11px;
  color: var(--ej-text-muted);
}

.progress-track {
  width: 100%;
  height: 3px;
  background-color: var(--ej-border);
  border-radius: 9999px;
  overflow: hidden;
  margin-top: 6px;
}

.progress-fill {
  height: 100%;
  background-color: var(--ej-color-brand);
  border-radius: 9999px;
}
</style>
