import { Node, mergeAttributes } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      /** 在光标处插入视频 */
      setVideo: (options: { src: string }) => ReturnType
    }
  }
}

/**
 * 视频：块级原子节点，输出为 <video src controls>，播放的是浏览器可直接解码的视频文件地址（mp4、webm 等）。
 *
 * 读入时兼容 <video><source src></video> 写法（wangEditor 等编辑器的输出）。
 */
export const Video = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  selectable: true,
  // 关闭拖拽，否则拖动进度条会被当作拖动节点
  draggable: false,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (el) => el.getAttribute('src') || el.querySelector('source[src]')?.getAttribute('src') || null,
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'video',
        getAttrs: (el) => (el.getAttribute('src') || el.querySelector('source[src]') ? null : false),
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['video', mergeAttributes({ controls: '', preload: 'metadata' }, HTMLAttributes)]
  },

  addCommands() {
    return {
      setVideo:
        ({ src }) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { src } }),
    }
  },
})
