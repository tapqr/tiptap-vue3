# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目

mtv-editor：基于 Tiptap v3 的 Vue 3 富文本编辑器，bun workspaces monorepo。代码注释、文档、UI 文案均为中文。

## 命令

```bash
bun install          # 安装依赖（锁文件是 bun.lock）
npm run dev          # 演示页 http://localhost:7101，#/ 桌面端，#/mobile 移动端
npm run typecheck    # vue-tsc 全量类型检查（packages + playground + 配置文件）
npm run build        # 依次构建 core → element-plus → vant
npm run build -w @mtv-editor/core   # 单独构建某个包
```

项目没有测试和 lint，验证改动靠 `npm run typecheck` 加上在 playground 里手动操作。`playground/src/shared.ts` 里的 `LEGACY_HTML` 专门用来检查旧编辑器（如 wangEditor）的 HTML 能否正确回显。

## 架构

结构是「底座 + UI 适配层」：

- `packages/core`：所有编辑逻辑、状态和 Tiptap 扩展都在这里，不依赖任何 UI 组件库。
- `packages/element-plus`（桌面端）和 `packages/vant`（移动端）：只负责渲染。

### 工具项是纯数据描述

`core/src/items.ts` 的 `createItems()` 把每个功能描述成一个 `MtvItem`，定义在 `core/src/types.ts`。工具项分 6 种 `type`：`button`、`select`、`color`、`link`、`table`、`insert`。每个工具项只提供状态函数（`isActive()`、`isDisabled()`、`value()`）和执行函数（`run()`、`set()`、`insert()`），不包含任何 UI。`insert` 是按网络地址插入（图片、视频），`insert(url)` 返回 `false` 表示地址无效，UI 层据此保持弹层打开并把 `tip` 显示为错误样式；有 `upload` 时还要提供本地上传入口。适配层按 `type` 分支渲染：

- element-plus：`packages/element-plus/src/components/ToolbarItem.vue`
- vant：`packages/vant/src/MtvEditor.vue` 里的 `onTap()` 和模板

改动时注意：

- **新增内置功能**：在 `items.ts` 里加工具项，再把名称加进 `core/src/defaults.ts` 的 `DEFAULT_TOOLBAR`。移动端的默认工具栏是 `packages/vant/src/MtvEditor.vue` 里的 `MOBILE_TOOLBAR`，需要单独维护。
- **新增工具项类型**：两个适配层都要补上对应的渲染分支。
- **图片菜单和表格菜单**（`DEFAULT_IMAGE_MENU`、`DEFAULT_TABLE_MENU`）是固定的，不能通过 props 配置。
- **按钮禁用状态**：`button()` 的 `checkCan: true` 会用 `ed().can().chain()` 试运行命令来判断是否可用。
- **依赖上传函数的工具项**：没传 `uploadFile` 时 `file` 被过滤掉（见 `use-mtv-editor.ts` 的 `isAvailable`）。`image` 始终可用，没传 `uploadImage` 时只是不带本地上传入口。

### `useMtvEditor()`（`core/src/use-mtv-editor.ts`）

适配层的写法是固定的：`defineProps({ ...mtvEditorProps, 自己的属性 })`，然后调用 `useMtvEditor(props, emit, { onError, defaultToolbar })`，最后 `defineExpose(ctx.expose)`。这个函数负责：

- **v-model 同步**：编辑器为空时回传 `''`。外部改值时先和当前 HTML 比较，相同就不调用 `setContent`，避免光标跳动。
- **上传**：维护 `uploading` 计数；上传出错时调用 UI 层传入的 `onError`。上传完成后插入位置要限制在文档范围内，因为异步期间文档可能已经变了。
- **上下文菜单**：根据 `context`（值为 `'image'`、`'table'` 或 `null`）决定显示哪组操作。桌面端用 `BubbleMenu` 显示；表格菜单通过 `tableAnchor` 定位在整张表上，而不是当前单元格。移动端则把工具栏替换成对应操作。
- **自定义扩展**：`extensions` 属性只在创建编辑器时生效。

### 单例依赖与导入规则

- 适配层**只从 `@mtv-editor/core` 导入** Tiptap 相关内容，包括 `EditorContent` 和 `BubbleMenu`。core 会重新导出它们，保证全局只有一份 `@tiptap/vue-3`。适配层的 `package.json` 只依赖 core，不要在适配层里直接依赖 `@tiptap/*`。
- 开发时 playground 和 typecheck 都直接使用各包源码：
  - 运行时由 `playground/vite.config.ts` 的 alias 解析到源码，并对 `vue` 和 `@tiptap/*` 做 `dedupe`。bun 的隔离式布局会生成多份副本，`dedupe` 用来避免出现多个实例。
  - 类型由 `tsconfig.base.json` 的 `paths` 解析到源码。
- 构建时适配层的 `tsconfig.build.json` 把 `paths` 设为空，会通过 workspace 依赖去读 core 的 `dist` 类型，所以必须先构建 core。

### 构建（`scripts/vite-lib.ts`）

三个包共用 `libConfig(pkg)`：

- 只输出 ESM。
- `dependencies` 和 `peerDependencies` 全部外置。
- CSS 合并输出为 `dist/style.css`。JS 不会自动引入样式，由使用者手动 import。
- 适配层的 `style.css` 通过 `@import '@mtv-editor/core/style.css'` 引入底座样式；构建时这个路径被 alias 到 core 源码并内联进去，使用者只需引入一个 css 文件。
- 类型声明由 `vue-tsc -p tsconfig.build.json` 生成到 `dist/types`。

### 内容与 HTML 兼容

输出的 HTML 要能脱离编辑器显示，也要能读入其他编辑器产生的旧内容，所以自定义属性尽量读写内联 `style`：

- `extensions/paragraph-format.ts`：首行缩进和行高是段落、标题上的全局属性，写在 `<p style>` 上，而不是 textStyle 的 span。
- `extensions/image.ts`：图片是**行内节点**，可与文字同行；`align` 为居中、居右时单独占一行，同时输出 `data-align` 和 `display: block` 内联样式，NodeView 容器也相应切换 `flex` / `inline-flex`。宽度输出为 `style="width"`，支持 px 和百分比；行内时百分比要设在容器上，单独占一行时设在包裹层上。高度不输出，始终等比。NodeView 补了移动端点按图片时的节点选区。
  - 修改图片属性**不要用 `updateAttributes`**：它走 `setNodeMarkup`，对叶子节点是整体替换，行内图片的 `NodeSelection` 会退化成文字光标，图片菜单随之消失。要用 `setImageAttrs`（内部用 `tr.setNodeAttribute`）。官方缩放提交 `onCommit` 也因此被替换。
- `extensions/video.ts`：视频是块级原子节点，输出 `<video src controls>`，读入时兼容 `<video><source src></video>`；没有地址的 `<video>` 会被丢弃。
- `extensions/variable.ts`：模板变量是行内原子节点，存储为 `<span data-variable="key">label</span>`。
- `extensions/file-drop-paste.ts`：粘贴或拖入的图片交给 `uploadImage` 上传，不会以 base64 写进正文。

正文样式类是 `.mtv-content`，在编辑器外用 `v-html` 展示时也使用它。颜色全部通过 `--mtv-*` CSS 变量读取，各适配层在自己的 `style.css` 里把它们映射到 `--el-*` 或 `--van-*`。

### 适配层的交互细节

- 工具栏容器绑定 `@mousedown="keepEditorFocus"`，阻止点击按钮时编辑器失焦。这个函数只拦截 `button`，下拉框不受影响。
- Vant 的 ActionSheet 和 Dialog 会先触发 `update:show(false)`，再触发 `select` 或 `confirm`。因此当前操作的工具项（`selectItem` 等）和弹层显隐（`sheet`）要分开存，关闭弹层时不能清空工具项。
