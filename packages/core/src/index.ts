import './styles/index.css'

export { useMtvEditor } from './use-mtv-editor'
export type { UseMtvEditorOptions, MtvEditorContext, MtvVirtualElement } from './use-mtv-editor'

export { mtvEditorProps, mtvEditorEmits } from './props'
export type { MtvEditorProps, MtvEditorResolvedProps, MtvEditorEmit } from './props'

export { createItems } from './items'
export type { ItemsContext } from './items'

export * from './extensions'
export * from './defaults'
export * from './types'
export { pickFiles, keepEditorFocus, isMediaUrl } from './utils'

// 适配层直接从底座取 Tiptap 的 Vue 组件，保证全局只有一份 @tiptap/vue-3
export { EditorContent } from '@tiptap/vue-3'
export { BubbleMenu } from '@tiptap/vue-3/menus'
export type { Editor } from '@tiptap/vue-3'
