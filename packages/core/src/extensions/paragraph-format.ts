import { Extension } from '@tiptap/core'

export interface ParagraphFormatOptions {
  /** 支持段落格式的节点 */
  types: string[]
  /** 首行缩进量 */
  indentSize: string
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    paragraphFormat: {
      /** 切换当前段落的首行缩进 */
      toggleIndent: () => ReturnType
      /** 设置当前段落行高 */
      setParagraphLineHeight: (lineHeight: string) => ReturnType
      unsetParagraphLineHeight: () => ReturnType
    }
  }
}

/**
 * 段落级格式：首行缩进、行高。
 *
 * 官方 LineHeight 扩展把行高放在 textStyle（span）上，只作用于选中的文字；
 * 中文排版习惯按整段设置行高和首行缩进，其他编辑器（如 wangEditor）也把它们写在 <p style> 上，
 * 所以这里作为段落/标题的全局属性实现，读写都走 style，已有内容可以直接回显。
 */
export const ParagraphFormat = Extension.create<ParagraphFormatOptions>({
  name: 'paragraphFormat',

  addOptions() {
    return {
      types: ['paragraph', 'heading'],
      indentSize: '2em',
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: false,
            parseHTML: (el) => {
              const v = el.style.textIndent
              return !!v && v !== '0' && v !== '0px'
            },
            renderHTML: (attrs) => (attrs.indent ? { style: `text-indent: ${this.options.indentSize}` } : {}),
          },
          lineHeight: {
            default: null,
            parseHTML: (el) => el.style.lineHeight || null,
            renderHTML: (attrs) => (attrs.lineHeight ? { style: `line-height: ${attrs.lineHeight}` } : {}),
          },
        },
      },
    ]
  },

  addCommands() {
    const types = this.options.types
    return {
      toggleIndent:
        () =>
        ({ state, commands }) => {
          const indent = !state.selection.$from.parent.attrs.indent
          return types.map((t) => commands.updateAttributes(t, { indent })).some(Boolean)
        },
      setParagraphLineHeight:
        (lineHeight) =>
        ({ commands }) =>
          types.map((t) => commands.updateAttributes(t, { lineHeight })).some(Boolean),
      unsetParagraphLineHeight:
        () =>
        ({ commands }) =>
          types.map((t) => commands.updateAttributes(t, { lineHeight: null })).some(Boolean),
    }
  },
})
