<template>
  <div class="md-stream" :class="{ 'md-stream--streaming': streaming }" v-html="html"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'

const props = withDefaults(
  defineProps<{
    /** 原始 markdown 文本（流式过程中不断追加） */
    content: string
    /** 是否仍在流式输出（追加光标效果） */
    streaming?: boolean
  }>(),
  {
    streaming: false,
  },
)

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: true,
})

const html = computed(() => md.render(props.content || ''))
</script>

<style scoped lang="scss">
.md-stream {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  line-height: 1.7;
  color: rgba(235, 246, 255, 0.92);
  word-break: break-word;

  :deep(p) {
    margin: 0 0 0.75em;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    margin: 1em 0 0.5em;
    font-weight: 600;
    line-height: 1.4;
    color: #fff;

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(h1) {
    font-size: 20px;
  }

  :deep(h2) {
    font-size: 18px;
  }

  :deep(h3) {
    font-size: 16px;
  }

  :deep(h4) {
    font-size: 15px;
  }

  :deep(ul),
  :deep(ol) {
    margin: 0.5em 0 0.75em;
    padding-left: 1.35em;
  }

  :deep(li) {
    margin: 0.25em 0;
  }

  :deep(strong) {
    font-weight: 600;
    color: #fff;
  }

  :deep(a) {
    color: #9aa6ff;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  :deep(code) {
    padding: 0.1em 0.35em;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.08);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.92em;
  }

  :deep(pre) {
    margin: 0.75em 0;
    padding: 12px 14px;
    overflow-x: auto;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.28);
    border: 1px solid rgba(255, 255, 255, 0.06);

    code {
      padding: 0;
      background: transparent;
    }
  }

  :deep(blockquote) {
    margin: 0.75em 0;
    padding: 0.25em 0 0.25em 12px;
    border-left: 3px solid rgba(153, 147, 255, 0.55);
    color: rgba(235, 246, 255, 0.72);
  }

  :deep(hr) {
    margin: 1em 0;
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  :deep(table) {
    width: 100%;
    margin: 0.75em 0;
    border-collapse: collapse;
    font-size: 13px;
    overflow: hidden;
    border-radius: 8px;
  }

  :deep(th),
  :deep(td) {
    padding: 8px 10px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    text-align: left;
  }

  :deep(th) {
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    font-weight: 500;
  }

  :deep(td) {
    background: rgba(0, 0, 0, 0.12);
  }

  &--streaming :deep(> *:last-child)::after {
    content: '';
    display: inline-block;
    width: 2px;
    height: 1em;
    margin-left: 2px;
    vertical-align: text-bottom;
    background: rgba(168, 162, 255, 0.9);
    animation: md-stream-caret 0.9s steps(1) infinite;
  }
}

@keyframes md-stream-caret {
  0%,
  45% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}
</style>
