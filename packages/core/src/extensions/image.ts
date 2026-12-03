import Image from '@tiptap/extension-image'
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
const ALIGN_FLEX: Record<string, string> = { left: 'flex-start', center: 'center', right: 'flex-end' }

const isPercent = (v: unknown): v is string => typeof v === 'string' && v.trim().endsWith('%')

/**
 * 在官方 Image 基础上：
 * - 默认开启拖拽缩放（官方 resize），允许 base64；
 * - 宽度输出为 style，兼容 style="width: 50%" 这类百分比宽度；高度不输出，始终等比；
 * - 增加对齐属性 align，输出为内联样式，脱离编辑器也能正确显示。
 */
export const MtvImage = Image.extend({
  addOptions() {
    return {
      ...this.parent!(),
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
      const view = parent(props) as NodeView & { dom: HTMLElement }
      const img = view.dom.querySelector('img')
      const wrapper = view.dom.querySelector<HTMLElement>('[data-resize-wrapper]')
      const apply = (node: PMNode) => {
        view.dom.style.justifyContent = ALIGN_FLEX[node.attrs.align] || 'flex-start'
        if (!img || !wrapper) return
        const { width } = node.attrs
        // 百分比要相对编辑区计算：包裹层是收缩宽度，直接给 img 设百分比会按包裹层算而变得很小
        if (isPercent(width)) {
          wrapper.style.width = width
          img.style.width = '100%'
        } else {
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
      setImageAlign:
        (align) =>
        ({ commands }) =>
          commands.updateAttributes(this.name, { align }),
      setImageWidth:
        (width) =>
        ({ commands }) =>
          commands.updateAttributes(this.name, { width, height: null }),
    }
  },
})
