import { computed, ref, watch, type ComputedRef, type Ref, type ShallowRef } from 'vue'
import { useEditor, type Editor } from '@tiptap/vue-3'
import type { Editor as CoreEditor } from '@tiptap/core'
import { createExtensions } from './extensions'
import { createItems } from './items'
import { DEFAULT_IMAGE_MENU, DEFAULT_TABLE_MENU, DEFAULT_TOOLBAR } from './defaults'
import { pickFiles } from './utils'
import type { MtvEditorEmit, MtvEditorResolvedProps } from './props'
import type { MtvContext, MtvEditorExpose, MtvItem, MtvToolbar } from './types'

export interface UseMtvEditorOptions {
  /** 上传失败等错误的提示方式，由 UI 层提供（如 ElMessage.error / showFailToast） */
  onError?: (message: string) => void
  /** 未传 toolbar 属性时使用的默认工具栏 */
  defaultToolbar?: MtvToolbar
}

/** 气泡菜单等浮层的定位参照（floating-ui 的 VirtualElement） */
export interface MtvVirtualElement {
  getBoundingClientRect: () => DOMRect
  getClientRects: () => DOMRectList
}

export interface MtvEditorContext {
  editor: ShallowRef<Editor | undefined>
  /** 全部工具项（内置 + 自定义），按名称索引 */
  items: ComputedRef<Record<string, MtvItem>>
  /** 按配置解析后的工具栏分组 */
  toolbar: ComputedRef<MtvItem[][]>
  /** 图片选中时的操作 */
  imageMenu: ComputedRef<MtvItem[]>
  /** 光标在表格内时的操作 */
  tableMenu: ComputedRef<MtvItem[]>
  /** 当前选区上下文：选中图片 / 在表格内 / 其他 */
  context: ComputedRef<MtvContext>
  /** 正在上传的文件数 */
  uploading: Ref<number>
  fullscreen: Ref<boolean>
  /** 字数（字符数） */
  characterCount: ComputedRef<number>
  /** 给 BubbleMenu 用的 shouldShow */
  shouldShowImageMenu: (props: { editor: CoreEditor }) => boolean
  shouldShowTableMenu: (props: { editor: CoreEditor }) => boolean
  /** 表格菜单的定位参照：整张表格，而不是当前单元格 */
  tableAnchor: () => MtvVirtualElement | null
  /** 组件应通过 defineExpose 暴露的方法 */
  expose: MtvEditorExpose
}

/**
 * 编辑器底座：负责创建编辑器、v-model 同步、只读、上传、工具项状态。
 * UI 适配层拿到返回值后只负责渲染。
 */
export function useMtvEditor(
  props: MtvEditorResolvedProps,
  emit: MtvEditorEmit,
  options: UseMtvEditorOptions = {},
): MtvEditorContext {
  const uploading = ref(0)
  const fullscreen = ref(false)
  const reportError = (msg: string) => (options.onError ?? console.error)(msg)

  const emitValue = (ed: CoreEditor) => {
    const html = ed.isEmpty ? '' : ed.getHTML()
    emit('update:modelValue', html)
    emit('change', html)
  }

  const editor = useEditor({
    content: props.modelValue,
    editable: !props.readOnly,
    extensions: [
      ...createExtensions({
        placeholder: props.placeholder,
        onFiles: (files, pos) => {
          void uploadImages(files, pos)
        },
      }),
      ...props.extensions,
    ],
    editorProps: { attributes: { class: 'mtv-content' } },
    onUpdate: ({ editor: ed }) => emitValue(ed),
  })

  // 外部改值（回显、重置表单）时同步进编辑器；自身编辑触发的回写不重复 setContent，避免光标跳动
  watch(
    () => props.modelValue,
    (val) => {
      const ed = editor.value
      if (!ed) return
      const current = ed.isEmpty ? '' : ed.getHTML()
      if ((val || '') === current) return
      ed.commands.setContent(val || '', { emitUpdate: false })
    },
  )

  watch(
    () => props.readOnly,
    (ro) => editor.value?.setEditable(!ro),
  )

  // ---------- 上传 ----------

  async function runUpload<T>(task: () => Promise<T>): Promise<T | null> {
    uploading.value++
    try {
      return await task()
    } catch (e) {
      reportError((e as Error)?.message || '上传失败')
      return null
    } finally {
      uploading.value--
    }
  }

  async function uploadImages(files: File[], pos?: number) {
    const upload = props.uploadImage
    if (!upload) return
    for (const file of files) {
      const src = await runUpload(() => upload(file))
      const ed = editor.value
      if (!src || !ed) continue
      // 上传是异步的，期间文档可能变化，插入位置需夹在文档范围内
      const at = Math.min(pos ?? ed.state.selection.from, ed.state.doc.content.size)
      ed.chain().focus().insertContentAt(at, { type: 'image', attrs: { src, alt: file.name } }).run()
      pos = undefined
    }
  }

  async function pickImage() {
    const files = await pickFiles(props.imageAccept, true)
    if (files.length) await uploadImages(files)
  }

  async function pickFile() {
    const upload = props.uploadFile
    if (!upload) return
    const files = await pickFiles(props.fileAccept, true)
    for (const file of files) {
      const res = await runUpload(() => upload(file))
      const ed = editor.value
      if (!res || !ed) continue
      const url = typeof res === 'string' ? res : res.url
      const name = (typeof res === 'object' && res.name) || file.name
      ed.chain()
        .focus()
        .insertContent([
          { type: 'text', text: name, marks: [{ type: 'link', attrs: { href: url, target: '_blank' } }] },
          { type: 'text', text: ' ' },
        ])
        .run()
    }
  }

  // ---------- 工具项 ----------

  const getEditor = () => editor.value as Editor

  const items = computed<Record<string, MtvItem>>(() => ({
    ...createItems({
      getEditor,
      fontFamilies: props.fontFamilies,
      fontSizes: props.fontSizes,
      lineHeights: props.lineHeights,
      colors: props.colors,
      pickImage: () => void pickImage(),
      pickFile: () => void pickFile(),
      isFullscreen: () => fullscreen.value,
      toggleFullscreen: () => {
        fullscreen.value = !fullscreen.value
      },
    }),
    ...(props.customItems?.(getEditor) ?? {}),
  }))

  const isAvailable = (name: string) => {
    if (name === 'image') return !!props.uploadImage
    if (name === 'file') return !!props.uploadFile
    return true
  }

  const warned = new Set<string>()
  const resolve = (names: string[]) =>
    names
      .filter(isAvailable)
      .map((name) => {
        const item = items.value[name]
        if (!item && !warned.has(name)) {
          warned.add(name)
          console.warn(`[mtv-editor] 未知的工具项：${name}`)
        }
        return item
      })
      .filter((item): item is MtvItem => !!item)

  const toolbar = computed(() =>
    (props.toolbar ?? options.defaultToolbar ?? DEFAULT_TOOLBAR).map(resolve).filter((g) => g.length > 0),
  )
  const imageMenu = computed(() => resolve(DEFAULT_IMAGE_MENU))
  const tableMenu = computed(() => resolve(DEFAULT_TABLE_MENU))

  const contextOf = (ed: CoreEditor): MtvContext => {
    if (!ed.isEditable) return null
    if (ed.isActive('image')) return 'image'
    if (ed.isActive('table')) return 'table'
    return null
  }
  const context = computed<MtvContext>(() => (editor.value ? contextOf(editor.value) : null))

  const characterCount = computed(() => editor.value?.storage.characterCount?.characters() ?? 0)

  function tableAnchor(): MtvVirtualElement | null {
    const ed = editor.value
    if (!ed) return null
    const { node } = ed.view.domAtPos(ed.state.selection.from)
    const el = (node.nodeType === 1 ? (node as HTMLElement) : node.parentElement)?.closest('table')
    if (!el) return null
    return { getBoundingClientRect: () => el.getBoundingClientRect(), getClientRects: () => el.getClientRects() }
  }

  // ---------- 对外方法 ----------

  const expose: MtvEditorExpose = {
    insertText: (text) => {
      if (text) editor.value?.chain().focus().insertContent({ type: 'text', text }).run()
    },
    insertHtml: (html) => {
      if (html) editor.value?.chain().focus().insertContent(html).run()
    },
    insertVariable: (variable) => {
      if (variable?.key) editor.value?.chain().focus().insertVariable(variable).run()
    },
    getEditor: () => editor.value,
    focus: () => {
      editor.value?.commands.focus()
    },
  }

  return {
    editor,
    items,
    toolbar,
    imageMenu,
    tableMenu,
    context,
    uploading,
    fullscreen,
    characterCount,
    shouldShowImageMenu: ({ editor: ed }) => contextOf(ed) === 'image',
    shouldShowTableMenu: ({ editor: ed }) => contextOf(ed) === 'table',
    tableAnchor,
    expose,
  }
}
