import type { ExtractPropTypes, ExtractPublicPropTypes, PropType } from 'vue'
import type { AnyExtension } from '@tiptap/core'
import type { MtvCustomItems, MtvOption, MtvToolbar, MtvUploadFile, MtvUploadImage } from './types'
import { DEFAULT_COLORS, DEFAULT_FONT_FAMILIES, DEFAULT_FONT_SIZES, DEFAULT_LINE_HEIGHTS } from './defaults'

/**
 * 所有 UI 适配层共用的属性定义。
 * 适配层组件用法：defineProps({ ...mtvEditorProps, 自己的额外属性 })
 */
export const mtvEditorProps = {
  /** HTML 内容；编辑器为空时回传 ''，便于必填校验 */
  modelValue: { type: String, default: '' },
  /** 只读 */
  readOnly: { type: Boolean, default: false },
  placeholder: { type: String, default: '请输入内容…' },
  /** 图片上传。不传则不显示图片按钮，粘贴/拖入的图片也不处理 */
  uploadImage: { type: Function as PropType<MtvUploadImage>, default: undefined },
  /** 附件上传，上传后以链接形式插入。不传则不显示附件按钮 */
  uploadFile: { type: Function as PropType<MtvUploadFile>, default: undefined },
  /** 图片选择框的 accept */
  imageAccept: { type: String, default: 'image/png,image/jpeg,image/gif,image/webp,image/bmp' },
  /** 附件选择框的 accept，默认不限 */
  fileAccept: { type: String, default: '' },
  /** 工具栏配置：按组排列的工具项名称；不传使用各适配层的默认值 */
  toolbar: { type: Array as PropType<MtvToolbar>, default: undefined },
  fontFamilies: { type: Array as PropType<MtvOption[]>, default: () => DEFAULT_FONT_FAMILIES },
  fontSizes: { type: Array as PropType<MtvOption[]>, default: () => DEFAULT_FONT_SIZES },
  lineHeights: { type: Array as PropType<string[]>, default: () => DEFAULT_LINE_HEIGHTS },
  colors: { type: Array as PropType<string[]>, default: () => DEFAULT_COLORS },
  /** 自定义工具项，返回的工具项可在 toolbar 中按名称使用 */
  customItems: { type: Function as PropType<MtvCustomItems>, default: undefined },
  /** 追加的 Tiptap 扩展（仅在创建时生效） */
  extensions: { type: Array as PropType<AnyExtension[]>, default: () => [] },
} as const

/** 组件使用者传入的属性 */
export type MtvEditorProps = ExtractPublicPropTypes<typeof mtvEditorProps>
/** 组件内部拿到的属性（已填充默认值） */
export type MtvEditorResolvedProps = Readonly<ExtractPropTypes<typeof mtvEditorProps>>

export const mtvEditorEmits: ['update:modelValue', 'change'] = ['update:modelValue', 'change']

export type MtvEditorEmit = (event: 'update:modelValue' | 'change', value: string) => void
