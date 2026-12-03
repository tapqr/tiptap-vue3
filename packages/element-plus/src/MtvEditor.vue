<script setup lang="ts">
import { ElMessage } from 'element-plus'
import {
  BubbleMenu, EditorContent, keepEditorFocus, mtvEditorEmits, mtvEditorProps, useMtvEditor,
} from '@mtv-editor/core'
import ToolbarItem from './components/ToolbarItem.vue'

defineOptions({ name: 'MtvEditor' })

const props = defineProps({
  ...mtvEditorProps,
  /** 编辑区高度（不含工具栏），内容超出时滚动；只读时随内容撑开 */
  height: { type: String, default: '300px' },
  /** 是否显示底部字数统计 */
  showWordCount: { type: Boolean, default: true },
})
const emit = defineEmits(mtvEditorEmits)

const ctx = useMtvEditor(props, emit, {
  onError: (message) => ElMessage.error(message),
})
const { editor, toolbar, imageMenu, tableMenu, uploading, fullscreen, characterCount } = ctx

defineExpose(ctx.expose)

const bubbleOptions = { placement: 'top', offset: 8 } as const
</script>

<template>
  <div class="mtv-editor mtv-el" :class="{ 'is-fullscreen': fullscreen, 'is-readonly': readOnly }">
    <div v-if="editor && !readOnly" class="mtv-toolbar" @mousedown="keepEditorFocus">
      <div v-for="(group, gi) in toolbar" :key="gi" class="mtv-toolbar-group">
        <ToolbarItem v-for="item in group" :key="item.name" :item="item" />
      </div>
    </div>

    <div class="mtv-body" :style="fullscreen || readOnly ? undefined : { height }">
      <EditorContent :editor="editor" />
    </div>

    <template v-if="editor">
      <BubbleMenu
        :editor="editor"
        plugin-key="mtvImageMenu"
        :should-show="ctx.shouldShowImageMenu"
        :options="bubbleOptions"
      >
        <div class="mtv-bubble" @mousedown="keepEditorFocus">
          <ToolbarItem v-for="item in imageMenu" :key="item.name" :item="item" />
        </div>
      </BubbleMenu>
      <BubbleMenu
        :editor="editor"
        plugin-key="mtvTableMenu"
        :should-show="ctx.shouldShowTableMenu"
        :get-referenced-virtual-element="ctx.tableAnchor"
        :options="bubbleOptions"
      >
        <div class="mtv-bubble" @mousedown="keepEditorFocus">
          <ToolbarItem v-for="item in tableMenu" :key="item.name" :item="item" />
        </div>
      </BubbleMenu>
    </template>

    <div v-if="editor && !readOnly && (showWordCount || uploading)" class="mtv-footer">
      <span v-if="uploading" class="mtv-uploading">正在上传 {{ uploading }} 个文件…</span>
      <span v-if="showWordCount" class="mtv-word-count">{{ characterCount }} 字</span>
    </div>
  </div>
</template>
