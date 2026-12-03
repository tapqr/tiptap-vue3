import type { Component } from 'vue'
import type { Editor } from '@tiptap/vue-3'

/** 下拉选项 */
export interface MtvOption {
  label: string
  value: string
  /** 选项自身的预览样式，如字体选项用对应字体显示 */
  style?: Record<string, string>
}

interface MtvItemBase {
  /** 唯一名称，用于工具栏配置 */
  name: string
  /** 提示文字 */
  title: string
  /** 图标组件；没有图标的项用 text 显示 */
  icon?: Component
  /** 文字按钮的内容（如 "50%"） */
  text?: string
}

/** 普通按钮：加粗、对齐、撤销等 */
export interface MtvButtonItem extends MtvItemBase {
  type: 'button'
  isActive: () => boolean
  isDisabled: () => boolean
  run: () => void
}

/**
 * 单选：标题级别、字体、字号、行高。
 * 带 icon 的选择项建议渲染为图标下拉（节省空间），否则渲染为下拉框。
 */
export interface MtvSelectItem extends MtvItemBase {
  type: 'select'
  placeholder: string
  options: MtvOption[]
  /** 是否允许清除（恢复默认） */
  clearable: boolean
  /** 清除选项的文字 */
  clearLabel: string
  /** 渲染为下拉框时的建议宽度（px） */
  width?: number
  value: () => string
  set: (value: string | null) => void
}

/** 颜色：文字颜色、背景色 */
export interface MtvColorItem extends MtvItemBase {
  type: 'color'
  icon: Component
  colors: string[]
  value: () => string
  set: (value: string | null) => void
}

/** 链接：需要 UI 层提供输入框 */
export interface MtvLinkItem extends MtvItemBase {
  type: 'link'
  icon: Component
  isActive: () => boolean
  value: () => string
  /** 传空则移除链接 */
  set: (href: string | null) => void
}

/** 插入表格：需要 UI 层提供行列选择 */
export interface MtvTableItem extends MtvItemBase {
  type: 'table'
  icon: Component
  maxRows: number
  maxCols: number
  insert: (rows: number, cols: number) => void
}

/** 按地址插入：图片、视频。UI 层提供地址输入框，有 upload 时再提供本地上传入口 */
export interface MtvInsertItem extends MtvItemBase {
  type: 'insert'
  icon: Component
  /** 输入框占位文字 */
  placeholder: string
  /** 输入框下方的说明；地址无效时 UI 层应以错误样式显示它 */
  tip: string
  /** 按地址插入；地址无效时返回 false，不插入 */
  insert: (url: string) => boolean
  /** 本地上传；不提供时只能输入地址 */
  upload?: () => void
  /** 本地上传入口的文字 */
  uploadText?: string
}

export type MtvItem = MtvButtonItem | MtvSelectItem | MtvColorItem | MtvLinkItem | MtvTableItem | MtvInsertItem

/** 工具栏配置：按组排列的工具项名称 */
export type MtvToolbar = string[][]

/** 图片上传：返回可访问的图片地址 */
export type MtvUploadImage = (file: File) => Promise<string>

/** 附件上传：返回地址，或地址加显示名称 */
export type MtvUploadFile = (file: File) => Promise<string | { url: string; name?: string }>

/** 模板变量 */
export interface MtvVariable {
  key: string
  label?: string
}

/** 当前选区所处的上下文，UI 层据此显示图片/表格的专属操作 */
export type MtvContext = 'image' | 'table' | null

/** 组件通过 ref 暴露的方法 */
export interface MtvEditorExpose {
  /** 在光标处插入纯文本 */
  insertText: (text: string) => void
  /** 在光标处插入 HTML */
  insertHtml: (html: string) => void
  /** 在光标处插入模板变量 */
  insertVariable: (variable: MtvVariable) => void
  /** Tiptap 编辑器实例 */
  getEditor: () => Editor | undefined
  focus: () => void
}

/** 自定义工具项的工厂函数 */
export type MtvCustomItems = (getEditor: () => Editor) => Record<string, MtvItem>
