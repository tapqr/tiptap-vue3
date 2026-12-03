import { Node, mergeAttributes } from '@tiptap/core'
import type { MtvVariable } from '../types'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    variable: {
      /** 在光标处插入模板变量 */
      insertVariable: (variable: MtvVariable) => ReturnType
    }
  }
}

/**
 * 模板变量（邮件合并、打印模板、通知模板等场景）。
 *
 * 行内原子节点：整体选中、整体删除，用户无法只删掉一半把变量改坏。
 * 存储为 <span data-variable="key">label</span>，渲染时按 data-variable 替换成实际值。
 */
export const Variable = Node.create({
  name: 'variable',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      key: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-variable'),
        renderHTML: (attrs) => ({ 'data-variable': attrs.key }),
      },
      label: {
        default: '',
        parseHTML: (el) => el.textContent,
        renderHTML: () => ({}),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-variable]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    return ['span', mergeAttributes({ class: 'mtv-variable' }, HTMLAttributes), node.attrs.label || node.attrs.key]
  },

  renderText({ node }) {
    return `{${node.attrs.label || node.attrs.key}}`
  },

  addCommands() {
    return {
      insertVariable:
        ({ key, label }) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { key, label: label ?? key } }),
    }
  },
})
