import type { MtvOption, MtvToolbar } from './types'

/** 默认字体：值带回退字体，跨平台尽量显示一致 */
export const DEFAULT_FONT_FAMILIES: MtvOption[] = [
  { label: '宋体', value: 'SimSun, "Songti SC", serif' },
  { label: '黑体', value: 'SimHei, "Heiti SC", sans-serif' },
  { label: '楷体', value: 'KaiTi, "Kaiti SC", serif' },
  { label: '仿宋', value: 'FangSong, STFangsong, serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", sans-serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: '等宽', value: 'Menlo, Consolas, monospace' },
].map((f) => ({ ...f, style: { fontFamily: f.value } }))

/** 默认字号（px） */
export const DEFAULT_FONT_SIZES: MtvOption[] = [12, 13, 14, 16, 18, 20, 24, 28, 32, 36].map((n) => ({
  label: `${n}px`,
  value: `${n}px`,
}))

/** 中文字号预设（初号～小五，单位 pt），可通过 fontSizes 属性启用 */
export const CHINESE_FONT_SIZES: MtvOption[] = [
  ['初号', '42pt'],
  ['小初', '36pt'],
  ['一号', '26pt'],
  ['小一', '24pt'],
  ['二号', '22pt'],
  ['小二', '18pt'],
  ['三号', '16pt'],
  ['小三', '15pt'],
  ['四号', '14pt'],
  ['小四', '12pt'],
  ['五号', '10.5pt'],
  ['小五', '9pt'],
].map(([label, value]) => ({ label, value }))

export const DEFAULT_LINE_HEIGHTS: string[] = ['1', '1.25', '1.5', '1.75', '2', '2.5', '3']

export const DEFAULT_COLORS: string[] = [
  '#000000', '#434343', '#666666', '#999999', '#cccccc', '#efefef', '#ffffff',
  '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0',
  '#0070c0', '#002060', '#7030a0', '#e6b8b7', '#fcd5b4', '#d8e4bc', '#c5d9f1',
]

export const DEFAULT_HEADING_LEVELS = [1, 2, 3, 4] as const

/** 完整工具栏（桌面端默认） */
export const DEFAULT_TOOLBAR: MtvToolbar = [
  ['undo', 'redo', 'clearFormat'],
  ['heading', 'fontFamily', 'fontSize'],
  ['bold', 'italic', 'underline', 'strike', 'color', 'backgroundColor'],
  ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify', 'indent', 'lineHeight'],
  ['bulletList', 'orderedList', 'blockquote', 'horizontalRule'],
  ['link', 'image', 'video', 'file', 'table'],
  ['fullscreen'],
]

/** 图片选中时的操作 */
export const DEFAULT_IMAGE_MENU: string[] = [
  'imageWidth25', 'imageWidth50', 'imageWidth100', 'imageWidthAuto',
  'imageAlignLeft', 'imageAlignCenter', 'imageAlignRight', 'imageDelete',
]

/** 光标在表格内时的操作 */
export const DEFAULT_TABLE_MENU: string[] = [
  'addRowBefore', 'addRowAfter', 'deleteRow',
  'addColumnBefore', 'addColumnAfter', 'deleteColumn',
  'mergeCells', 'splitCell', 'toggleHeaderRow', 'deleteTable',
]
