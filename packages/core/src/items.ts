import type { Editor, ChainedCommands } from '@tiptap/core'
import {
  Undo2, Redo2, RemoveFormatting, Bold, Italic, Underline, Strikethrough, Baseline, Highlighter,
  TextAlignStart, TextAlignCenter, TextAlignEnd, TextAlignJustify, ListIndentIncrease, ArrowUpDown,
  List, ListOrdered, Quote, Minus, Link, ImagePlus, Video, Paperclip, Table, Maximize2, Minimize2, Trash2,
  BetweenHorizontalStart, BetweenHorizontalEnd, BetweenVerticalStart, BetweenVerticalEnd,
  TableCellsMerge, TableCellsSplit, PanelTop,
} from 'lucide-vue-next'
import type { Component } from 'vue'
import type { MtvButtonItem, MtvItem, MtvOption } from './types'
import { DEFAULT_HEADING_LEVELS } from './defaults'
import { isMediaUrl } from './utils'

export interface ItemsContext {
  getEditor: () => Editor
  fontFamilies: MtvOption[]
  fontSizes: MtvOption[]
  lineHeights: string[]
  colors: string[]
  /** 选择本地图片上传；未配置 uploadImage 时不传，图片只能按地址插入 */
  pickImage?: () => void
  pickFile: () => void
  isFullscreen: () => boolean
  toggleFullscreen: () => void
}

/**
 * 创建全部内置工具项。
 *
 * 每个工具项只描述"是什么、当前状态、怎么执行"，不涉及任何 UI 组件；
 * 各 UI 适配层按 type 渲染成自己的按钮、下拉、弹层即可。
 */
export function createItems(ctx: ItemsContext): Record<string, MtvItem> {
  const ed = ctx.getEditor
  const chain = () => ed().chain().focus()
  const textStyle = (key: string): string => ed().getAttributes('textStyle')[key] || ''

  const button = (
    name: string,
    title: string,
    icon: Component | null,
    run: (c: ChainedCommands) => ChainedCommands,
    opts: { active?: () => boolean; text?: string; checkCan?: boolean } = {},
  ): MtvButtonItem => ({
    type: 'button',
    name,
    title,
    icon: icon ?? undefined,
    text: opts.text,
    isActive: opts.active ?? (() => false),
    // checkCan：以 dry-run 判断命令当前是否可执行（撤销、表格操作等）
    isDisabled: opts.checkCan ? () => !run(ed().can().chain()).run() : () => false,
    run: () => {
      run(chain()).run()
    },
  })

  const items: MtvItem[] = [
    // ---------- 历史 ----------
    button('undo', '撤销', Undo2, (c) => c.undo(), { checkCan: true }),
    button('redo', '重做', Redo2, (c) => c.redo(), { checkCan: true }),
    button('clearFormat', '清除格式', RemoveFormatting, (c) =>
      c.unsetAllMarks().unsetTextAlign().unsetParagraphLineHeight().updateAttributes('paragraph', { indent: false }),
    ),

    // ---------- 段落类型、字体、字号 ----------
    {
      type: 'select',
      name: 'heading',
      title: '段落格式',
      placeholder: '正文',
      clearable: false,
      clearLabel: '',
      width: 76,
      options: [
        { label: '正文', value: 'p' },
        ...DEFAULT_HEADING_LEVELS.map((l) => ({ label: `标题 ${l}`, value: `h${l}` })),
      ],
      value: () => {
        for (const level of DEFAULT_HEADING_LEVELS) if (ed().isActive('heading', { level })) return `h${level}`
        return 'p'
      },
      set: (v) => {
        if (!v || v === 'p') chain().setParagraph().run()
        else chain().setHeading({ level: Number(v.slice(1)) as (typeof DEFAULT_HEADING_LEVELS)[number] }).run()
      },
    },
    {
      type: 'select',
      name: 'fontFamily',
      title: '字体',
      placeholder: '字体',
      clearable: true,
      clearLabel: '默认字体',
      width: 92,
      options: ctx.fontFamilies,
      value: () => textStyle('fontFamily'),
      set: (v) => (v ? chain().setFontFamily(v).run() : chain().unsetFontFamily().run()),
    },
    {
      type: 'select',
      name: 'fontSize',
      title: '字号',
      placeholder: '字号',
      clearable: true,
      clearLabel: '默认字号',
      width: 76,
      options: ctx.fontSizes,
      value: () => textStyle('fontSize'),
      set: (v) => (v ? chain().setFontSize(v).run() : chain().unsetFontSize().run()),
    },

    // ---------- 文字样式 ----------
    button('bold', '加粗', Bold, (c) => c.toggleBold(), { active: () => ed().isActive('bold') }),
    button('italic', '斜体', Italic, (c) => c.toggleItalic(), { active: () => ed().isActive('italic') }),
    button('underline', '下划线', Underline, (c) => c.toggleUnderline(), { active: () => ed().isActive('underline') }),
    button('strike', '删除线', Strikethrough, (c) => c.toggleStrike(), { active: () => ed().isActive('strike') }),
    {
      type: 'color',
      name: 'color',
      title: '文字颜色',
      icon: Baseline,
      colors: ctx.colors,
      value: () => textStyle('color'),
      set: (v) => (v ? chain().setColor(v).run() : chain().unsetColor().run()),
    },
    {
      type: 'color',
      name: 'backgroundColor',
      title: '背景色',
      icon: Highlighter,
      colors: ctx.colors,
      value: () => textStyle('backgroundColor'),
      set: (v) => (v ? chain().setBackgroundColor(v).run() : chain().unsetBackgroundColor().run()),
    },

    // ---------- 段落 ----------
    ...(
      [
        ['alignLeft', '左对齐', TextAlignStart, 'left'],
        ['alignCenter', '居中', TextAlignCenter, 'center'],
        ['alignRight', '右对齐', TextAlignEnd, 'right'],
        ['alignJustify', '两端对齐', TextAlignJustify, 'justify'],
      ] as const
    ).map(([name, title, icon, align]) =>
      button(name, title, icon, (c) => c.setTextAlign(align), { active: () => ed().isActive({ textAlign: align }) }),
    ),
    button('indent', '首行缩进', ListIndentIncrease, (c) => c.toggleIndent(), {
      active: () => ed().isActive({ indent: true }),
    }),
    {
      type: 'select',
      name: 'lineHeight',
      title: '行高',
      icon: ArrowUpDown,
      placeholder: '行高',
      clearable: true,
      clearLabel: '默认行高',
      options: ctx.lineHeights.map((v) => ({ label: v, value: v })),
      value: () => ed().state.selection.$from.parent.attrs.lineHeight || '',
      set: (v) => (v ? chain().setParagraphLineHeight(v).run() : chain().unsetParagraphLineHeight().run()),
    },

    // ---------- 结构 ----------
    button('bulletList', '无序列表', List, (c) => c.toggleBulletList(), { active: () => ed().isActive('bulletList') }),
    button('orderedList', '有序列表', ListOrdered, (c) => c.toggleOrderedList(), {
      active: () => ed().isActive('orderedList'),
    }),
    button('blockquote', '引用', Quote, (c) => c.toggleBlockquote(), { active: () => ed().isActive('blockquote') }),
    button('horizontalRule', '分割线', Minus, (c) => c.setHorizontalRule()),

    // ---------- 插入 ----------
    {
      type: 'link',
      name: 'link',
      title: '链接',
      icon: Link,
      isActive: () => ed().isActive('link'),
      value: () => ed().getAttributes('link').href || '',
      set: (href) => {
        const url = href?.trim()
        if (!url) {
          chain().extendMarkRange('link').unsetLink().run()
          return
        }
        if (ed().state.selection.empty && !ed().isActive('link')) {
          chain()
            .insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] })
            .run()
        } else {
          chain().extendMarkRange('link').setLink({ href: url }).run()
        }
      },
    },
    {
      type: 'insert',
      name: 'image',
      title: '插入图片',
      icon: ImagePlus,
      placeholder: '图片地址，如 https://example.com/a.png',
      tip: '支持 http(s):// 开头或以 / 开头的地址',
      insert: (url) => {
        const src = url.trim()
        if (!isMediaUrl(src)) return false
        chain().setImage({ src }).run()
        return true
      },
      upload: ctx.pickImage,
      uploadText: '上传本地图片',
    },
    {
      type: 'insert',
      name: 'video',
      title: '插入视频',
      icon: Video,
      placeholder: '视频地址，如 https://example.com/a.mp4',
      tip: '支持 mp4、webm 等浏览器可直接播放的视频文件地址',
      insert: (url) => {
        const src = url.trim()
        if (!isMediaUrl(src)) return false
        chain().setVideo({ src }).run()
        return true
      },
    },
    { ...button('file', '上传附件', Paperclip, (c) => c), run: ctx.pickFile },
    {
      type: 'table',
      name: 'table',
      title: '插入表格',
      icon: Table,
      maxRows: 8,
      maxCols: 8,
      insert: (rows, cols) => {
        chain().insertTable({ rows, cols, withHeaderRow: false }).run()
      },
    },

    // ---------- 视图 ----------
    {
      type: 'button',
      name: 'fullscreen',
      get title() {
        return ctx.isFullscreen() ? '退出全屏' : '全屏'
      },
      get icon() {
        return ctx.isFullscreen() ? Minimize2 : Maximize2
      },
      isActive: () => false,
      isDisabled: () => false,
      run: ctx.toggleFullscreen,
    },

    // ---------- 图片操作 ----------
    ...(
      [
        ['imageWidth25', '25%', '25%'],
        ['imageWidth50', '50%', '50%'],
        ['imageWidth100', '100%', '100%'],
        ['imageWidthAuto', '原始', null],
      ] as const
    ).map(([name, text, width]) =>
      button(name, `图片宽度：${text}`, null, (c) => c.setImageWidth(width), {
        text,
        active: () => (ed().getAttributes('image').width ?? null) === width,
      }),
    ),
    ...(
      [
        ['imageAlignLeft', '图片居左', TextAlignStart, null],
        ['imageAlignCenter', '图片居中', TextAlignCenter, 'center'],
        ['imageAlignRight', '图片居右', TextAlignEnd, 'right'],
      ] as const
    ).map(([name, title, icon, align]) =>
      button(name, title, icon, (c) => c.setImageAlign(align), {
        active: () => {
          const cur = ed().getAttributes('image').align ?? null
          return align === null ? cur === null || cur === 'left' : cur === align
        },
      }),
    ),
    button('imageDelete', '删除图片', Trash2, (c) => c.deleteSelection()),

    // ---------- 表格操作 ----------
    button('addRowBefore', '上方插入行', BetweenHorizontalStart, (c) => c.addRowBefore(), { checkCan: true }),
    button('addRowAfter', '下方插入行', BetweenHorizontalEnd, (c) => c.addRowAfter(), { checkCan: true }),
    button('deleteRow', '删除行', null, (c) => c.deleteRow(), { checkCan: true, text: '删行' }),
    button('addColumnBefore', '左侧插入列', BetweenVerticalStart, (c) => c.addColumnBefore(), { checkCan: true }),
    button('addColumnAfter', '右侧插入列', BetweenVerticalEnd, (c) => c.addColumnAfter(), { checkCan: true }),
    button('deleteColumn', '删除列', null, (c) => c.deleteColumn(), { checkCan: true, text: '删列' }),
    button('mergeCells', '合并单元格', TableCellsMerge, (c) => c.mergeCells(), { checkCan: true }),
    button('splitCell', '拆分单元格', TableCellsSplit, (c) => c.splitCell(), { checkCan: true }),
    button('toggleHeaderRow', '切换表头行', PanelTop, (c) => c.toggleHeaderRow(), { checkCan: true }),
    button('deleteTable', '删除表格', Trash2, (c) => c.deleteTable(), { checkCan: true }),
  ]

  return Object.fromEntries(items.map((item) => [item.name, item]))
}
