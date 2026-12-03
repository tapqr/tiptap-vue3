import Image from '@tiptap/extension-image'
import type { Command } from '@tiptap/core'
import type { NodeView } from '@tiptap/pm/view'
import type { Node as PMNode } from '@tiptap/pm/model'

export type MtvImageAlign = 'left' | 'center' | 'right'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    mtvImage: {
      /** 设置选中图片的对齐方式，传 null 恢复默认（居左） */
      setImageAlign: (align: MtvImageAlign | null) => ReturnType
      /** 设置选中图片的宽度：数字为 px，字符串可为百分比，null 为原始大小 */
      setImageWidth: (width: number | string | null) => ReturnType
    }
  }
}

const ALIGN_STYLE: Record<string, string> = {
  center: 'display: block; margin-left: auto; margin-right: auto',
  right: 'display: block; margin-left: auto',
}
const ALIGN_FLEX: Record<string, string> = { center: 'center', right: 'flex-end' }

const isPercent = (v: unknown): v is string => typeof v === 'string' && v.trim().endsWith('%')

/**
 * 修改选区内图片的属性，并保持图片的选中状态。
 *
 * 不用 updateAttributes：它走 setNodeMarkup，对图片这种叶子节点是整体替换，
 * 选区映射时节点算作被删除，行内图片的节点选区会退化成文字光标，图片菜单随之消失。
 * setNodeAttribute 只改属性、不替换节点，节点选区得以保留。
 */
const setImageAttrs =
  (typeName: string, attrs: Record<string, unknown>): Command =>
  ({ state, tr, dispatch }) => {
    let found = false
    const { from, to } = state.selection
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.name !== typeName) return
      found = true
      if (dispatch) for (const [key, value] of Object.entries(attrs)) tr.setNodeAttribute(pos, key, value)
    })
    return found
  }

/**
 * 在官方 Image 基础上：
 * - 改为行内节点，图片可以和文字同行；居中、居右的图片单独占一行（输出为 display: block）；
 * - 默认开启拖拽缩放（官方 resize），允许 base64；
 * - 宽度输出为 style，兼容 style="width: 50%" 这类百分比宽度；高度不输出，始终等比；
 * - 增加对齐属性 align，输出为内联样式，脱离编辑器也能正确显示。
 */
export const MtvImage = Image.extend({
  addOptions() {
    return {
      ...this.parent!(),
      inline: true,
      allowBase64: true,
      resize: {
        enabled: true,
        directions: ['bottom-right', 'bottom-left'],
        minWidth: 40,
        alwaysPreserveAspectRatio: true,
      },
    }
  },

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          const v = el.style.width || el.getAttribute('width')
          if (!v || v === 'auto') return null
          if (isPercent(v)) return v
          const n = parseFloat(v)
          return Number.isFinite(n) ? Math.round(n) : null
        },
        renderHTML: (attrs) => {
          if (!attrs.width) return {}
          return { style: `width: ${isPercent(attrs.width) ? attrs.width : `${attrs.width}px`}` }
        },
      },
      height: {
        default: null,
        parseHTML: () => null,
        renderHTML: () => ({}),
      },
      align: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-align'),
        renderHTML: (attrs) =>
          attrs.align && ALIGN_STYLE[attrs.align] ? { 'data-align': attrs.align, style: ALIGN_STYLE[attrs.align] } : {},
      },
    }
  },

  addNodeView() {
    const parent = this.parent?.()
    if (!parent) return null
    return (props) => {
      const view = parent(props) as NodeView & {
        dom: HTMLElement
        /** ResizableNodeView 拖拽缩放结束时的回调 */
        onCommit?: (width: number, height: number) => void
      }
      const img = view.dom.querySelector('img')
      const wrapper = view.dom.querySelector<HTMLElement>('[data-resize-wrapper]')
      const container = view.dom
      const apply = (node: PMNode) => {
        const { width, align } = node.attrs
        // 居中、居右单独占一行，与输出的 display: block 一致；默认（居左）是行内，可与文字同行
        const block = !!ALIGN_FLEX[align]
        container.style.display = block ? 'flex' : 'inline-flex'
        container.style.justifyContent = ALIGN_FLEX[align] || ''
        container.classList.toggle('is-block', block)
        if (!img || !wrapper) return
        // 百分比要相对段落宽度计算。包裹层和行内容器都是收缩宽度，直接给 img 设百分比会按它们算而变得很小：
        // 单独占一行时容器是整行宽，百分比放在包裹层；行内时百分比放在容器上
        if (isPercent(width)) {
          container.style.width = block ? '' : width
          wrapper.style.width = block ? width : '100%'
          img.style.width = '100%'
        } else {
          container.style.width = ''
          wrapper.style.width = ''
          img.style.width = width ? `${width}px` : ''
        }
        img.style.height = 'auto'
      }
      apply(props.node)
      // 触屏点按图片时 ProseMirror 不会建立节点选区（桌面端在 mousedown 里处理），这里补上，
      // 否则移动端无法选中图片、也就无法调整宽度和对齐
      view.dom.addEventListener('click', () => {
        const pos = typeof props.getPos === 'function' ? props.getPos() : undefined
        if (pos == null || !props.editor.isEditable) return
        const sel = props.editor.state.selection
        if (sel.from === pos && sel.to === pos + props.node.nodeSize) return
        props.editor.commands.setNodeSelection(pos)
      })
      // 官方的缩放提交用 updateAttributes，会丢失行内图片的节点选区（见 setImageAttrs），这里替换掉
      if (view.onCommit) {
        view.onCommit = (width) => {
          const pos = typeof props.getPos === 'function' ? props.getPos() : undefined
          if (pos == null) return
          props.editor
            .chain()
            .setNodeSelection(pos)
            .command(setImageAttrs(this.name, { width: Math.round(width), height: null }))
            .run()
        }
      }
      const origUpdate = view.update?.bind(view)
      view.update = (node, decorations, inner) => {
        const ok = origUpdate ? origUpdate(node, decorations, inner) : false
        if (ok) apply(node)
        return ok
      }
      return view
    }
  },

  addCommands() {
    return {
      ...this.parent?.(),
      setImageAlign: (align) => setImageAttrs(this.name, { align }),
      setImageWidth: (width) => setImageAttrs(this.name, { width, height: null }),
    }
  },
})
