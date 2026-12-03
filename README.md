# mtv-editor

基于 [Tiptap v3](https://tiptap.dev) 的 Vue 3 富文本编辑器。采用「底座 + UI 适配层」结构：编辑逻辑、状态、工具项都在底座里，
UI 适配层只负责渲染，桌面端用 Element Plus、移动端用 Vant，接入其他组件库也只需要写一层渲染。

```
@mtv-editor/core          底座：Tiptap 扩展、useMtvEditor()、工具项描述、正文样式。不依赖任何 UI 组件库
├─ @mtv-editor/element-plus  桌面端：工具栏 + 下拉 + 气泡菜单
└─ @mtv-editor/vant          移动端：吸顶横滑工具栏 + ActionSheet / Popup，选中图片或进入表格时工具栏切换为对应操作
```

## 功能

| 类别 | 功能 |
| --- | --- |
| 文字 | 加粗、斜体、下划线、删除线、文字颜色、背景色、字体、字号（内置 px 与中文字号两套预设）、清除格式 |
| 段落 | 正文 / 标题 1～4、左中右 / 两端对齐、首行缩进、段落行高、有序 / 无序列表、引用、分割线 |
| 插入 | 链接、图片（网络地址，或按钮 / 粘贴 / 拖入走自定义上传）、视频（网络地址）、附件（上传后插入链接）、表格 |
| 图片 | 行内显示，可与文字同行；拖拽缩放，宽度 25% / 50% / 100% / 原始，左中右对齐（居中、居右时单独占一行） |
| 表格 | 插入、拖动列宽、增删行列、合并拆分单元格、切换表头 |
| 模板变量 | 行内原子节点，整体选中、整体删除，存为 `<span data-variable="key">`，适合邮件、通知、打印模板 |
| 其他 | 撤销重做、只读、全屏（桌面端）、字数统计、占位提示 |

兼容其他编辑器（如 wangEditor）常见的输出写法：段落 `style` 上的首行缩进与行高、`px` 字号、百分比图片宽度等都能原样回显。

## 安装

```bash
# 桌面端
npm i @mtv-editor/element-plus element-plus
# 移动端
npm i @mtv-editor/vant vant
```

`vue`（≥ 3.4）和对应 UI 库是 peer 依赖，Tiptap 由 `@mtv-editor/core` 自动带入。

## 使用

### 桌面端（Element Plus）

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MtvEditor, type MtvEditorExpose } from '@mtv-editor/element-plus'
import '@mtv-editor/element-plus/style.css'

const html = ref('')
const editor = ref<MtvEditorExpose>()

async function uploadImage(file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body: form }).then((r) => r.json())
  return res.url // 返回可访问的图片地址
}
</script>

<template>
  <MtvEditor ref="editor" v-model="html" :upload-image="uploadImage" height="400px" />
</template>
```

Element Plus 本身的样式需要宿主项目引入（完整引入或按需引入均可；按需引入时注意 `ElMessageBox`、`ElMessage` 的样式）。

### 移动端（Vant）

```vue
<script setup lang="ts">
import { MtvEditor } from '@mtv-editor/vant'
import '@mtv-editor/vant/style.css'
</script>

<template>
  <!-- 页面有固定导航栏时，用 sticky-offset 让工具栏吸顶在导航栏下方 -->
  <MtvEditor v-model="html" :upload-image="uploadImage" sticky-offset="46px" />
</template>
```

### 在编辑器外展示内容

详情页、打印页用 `v-html` 展示时，给容器加 `class="mtv-content"`，与编辑器内显示一致：

```vue
<div class="mtv-content" v-html="html" />
```

只用于展示、不用编辑器的页面，可以只引入底座样式 `@mtv-editor/core/style.css`。

## API

### 公共属性（两个适配层相同）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `''` | HTML；编辑器为空时回传 `''`，便于必填校验 |
| `read-only` | `boolean` | `false` | 只读：隐藏工具栏，不可编辑 |
| `placeholder` | `string` | `请输入内容…` | |
| `upload-image` | `(file: File) => Promise<string>` | - | 不传时图片只能按网络地址插入，粘贴 / 拖入的图片也不处理 |
| `upload-file` | `(file: File) => Promise<string \| { url, name? }>` | - | 不传则不显示附件按钮 |
| `image-accept` / `file-accept` | `string` | 常见图片 / 不限 | 文件选择框的 accept |
| `toolbar` | `string[][]` | 见下文 | 按组排列的工具项名称 |
| `font-families` / `font-sizes` | `MtvOption[]` | 内置 | 字体、字号选项 |
| `line-heights` | `string[]` | `1`～`3` | 行高选项 |
| `colors` | `string[]` | 21 色 | 文字颜色、背景色色板 |
| `custom-items` | `(getEditor) => Record<string, MtvItem>` | - | 自定义工具项 |
| `extensions` | `AnyExtension[]` | `[]` | 追加的 Tiptap 扩展 |

上传函数抛出异常时，组件会用 UI 库的提示组件显示 `error.message`，可以在函数里做大小校验后直接 `throw new Error('…')`。

### 适配层专属属性

| 适配层 | 属性 | 默认值 | 说明 |
| --- | --- | --- | --- |
| element-plus | `height` | `300px` | 编辑区高度，超出滚动；只读时随内容撑开 |
| element-plus | `show-word-count` | `true` | 底部字数统计 |
| vant | `min-height` | `200px` | 编辑区最小高度，随内容增高 |
| vant | `sticky-offset` | `0px` | 工具栏吸顶时距顶部的距离 |

### 事件与方法

- 事件：`update:modelValue`、`change`
- ref 方法：`insertText(text)`、`insertHtml(html)`、`insertVariable({ key, label })`、`getEditor()`（Tiptap 实例）、`focus()`

## 工具栏配置

```vue
<MtvEditor :toolbar="[['bold', 'italic', 'underline'], ['bulletList', 'orderedList'], ['link', 'image']]" />
```

内置工具项名称：

| 分组 | 名称 |
| --- | --- |
| 历史 | `undo` `redo` `clearFormat` |
| 文字 | `heading` `fontFamily` `fontSize` `bold` `italic` `underline` `strike` `color` `backgroundColor` |
| 段落 | `alignLeft` `alignCenter` `alignRight` `alignJustify` `indent` `lineHeight` |
| 结构 | `bulletList` `orderedList` `blockquote` `horizontalRule` |
| 插入 | `link` `image` `video` `file` `table` |
| 视图 | `fullscreen` |

桌面端默认使用 `DEFAULT_TOOLBAR`（全部工具项）；移动端默认去掉了字体、两端对齐、全屏。图片和表格的上下文操作固定启用。

图片、视频按网络地址插入时，地址需以 `http://`、`https://`、`//` 或 `/` 开头。视频存为 `<video src controls>`，需是浏览器能直接播放的文件地址（mp4、webm 等），不支持视频网站的分享页链接；读入时兼容 `<video><source src></video>` 写法。

中文字号预设：

```ts
import { CHINESE_FONT_SIZES } from '@mtv-editor/core'
// <MtvEditor :font-sizes="CHINESE_FONT_SIZES" />   初号～小五，单位 pt
```

### 自定义工具项

工具项是纯数据描述，两个适配层都能渲染：

```ts
import type { MtvCustomItems } from '@mtv-editor/core'
import { Sparkles } from 'lucide-vue-next'

const customItems: MtvCustomItems = (getEditor) => ({
  signature: {
    type: 'button',
    name: 'signature',
    title: '插入签名',
    icon: Sparkles,
    isActive: () => false,
    isDisabled: () => false,
    run: () => getEditor().chain().focus().insertContent('<p>—— 某某团队</p>').run(),
  },
})
// <MtvEditor :custom-items="customItems" :toolbar="[['bold', 'italic'], ['signature']]" />
```

工具项共 6 种类型：`button`、`select`（`options` + `value()` + `set()`）、`color`、`link`、`table`、`insert`（按地址插入，可带本地上传），定义见 `packages/core/src/types.ts`。

## 主题

所有颜色都通过 CSS 变量读取，适配层已映射到对应 UI 库的变量（`--el-*` / `--van-*`），一般不需要额外配置。需要覆盖时：

```css
.mtv-editor,
.mtv-content {
  --mtv-color-primary: #7c4dff;
}
```

| 变量 | 用途 |
| --- | --- |
| `--mtv-color-primary` / `--mtv-color-primary-light` | 主色、主色浅底（链接、变量标签、选中描边） |
| `--mtv-color-text` / `--mtv-color-text-secondary` | 正文、次要文字（引用） |
| `--mtv-color-placeholder` | 占位文字 |
| `--mtv-color-border` / `--mtv-color-fill` | 分割线、引用与表头底色 |
| `--mtv-table-border` | 表格边框 |
| `--mtv-font-size` / `--mtv-line-height` | 正文字号、行高 |

## 接入其他 UI 库

底座的 `useMtvEditor()` 返回渲染需要的一切，适配层只需把工具项按 `type` 渲染出来：

```ts
import { useMtvEditor, mtvEditorProps, mtvEditorEmits, EditorContent, BubbleMenu, keepEditorFocus } from '@mtv-editor/core'

const props = defineProps({ ...mtvEditorProps })
const emit = defineEmits(mtvEditorEmits)
const ctx = useMtvEditor(props, emit, { onError: (msg) => toast(msg) })
defineExpose(ctx.expose)

// ctx.toolbar     MtvItem[][]   工具栏分组
// ctx.imageMenu   MtvItem[]     图片选中时的操作
// ctx.tableMenu   MtvItem[]     表格内的操作
// ctx.context     'image' | 'table' | null
// ctx.editor      传给 <EditorContent :editor="ctx.editor" />
```

可参考 `packages/element-plus/src`（约 240 行）与 `packages/vant/src`（约 270 行）。

## 开发

```bash
bun install          # 安装依赖
npm run dev          # 演示页 http://localhost:7101（#/ 桌面端，#/mobile 移动端），直接引用各包源码
npm run typecheck    # 全量类型检查
npm run build        # 依次构建 core → element-plus → vant，输出 dist/（ESM + style.css + .d.ts）
```

## 致谢

- [Tiptap](https://tiptap.dev)、[ProseMirror](https://prosemirror.net)（MIT）
- 图标来自 [Lucide](https://lucide.dev)（ISC）

## License

[MIT](./LICENSE)
