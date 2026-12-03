import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'

export interface FileDropPasteOptions {
  /** 粘贴/拖入图片时的回调；为 null 时不拦截 */
  onFiles: ((files: File[], pos: number) => void) | null
}

const getImages = (list?: FileList | null) => Array.from(list || []).filter((f) => f.type.startsWith('image/'))

/**
 * 粘贴 / 拖入图片时交给业务上传，不把 base64 直接塞进正文。
 * 只拦截"包含图片文件"的粘贴；普通文字、HTML 粘贴保持默认行为。
 */
export const FileDropPaste = Extension.create<FileDropPasteOptions>({
  name: 'fileDropPaste',

  addOptions() {
    return { onFiles: null }
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('mtvFileDropPaste'),
        props: {
          handlePaste: (view, event) => {
            const files = getImages(event.clipboardData?.files)
            if (!files.length || !this.options.onFiles) return false
            event.preventDefault()
            this.options.onFiles(files, view.state.selection.from)
            return true
          },
          handleDrop: (view, event, _slice, moved) => {
            if (moved) return false
            const files = getImages(event.dataTransfer?.files)
            if (!files.length || !this.options.onFiles) return false
            event.preventDefault()
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            this.options.onFiles(files, pos ?? view.state.selection.from)
            return true
          },
        },
      }),
    ]
  },
})
