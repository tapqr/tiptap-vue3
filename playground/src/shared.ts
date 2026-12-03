import type { MtvVariable } from '@mtv-editor/core'

/** 演示用上传：模拟网络延迟后转成 data URL。实际项目中换成真实上传接口，返回文件地址 */
export function mockUploadImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error(`「${file.name}」超过 5MB`))
      return
    }
    const reader = new FileReader()
    reader.onload = () => setTimeout(() => resolve(reader.result as string), 600)
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
}

export function mockUploadFile(file: File): Promise<{ url: string; name: string }> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ url: URL.createObjectURL(file), name: file.name }), 600)
  })
}

export const VARIABLES: MtvVariable[] = [
  { key: 'name', label: '姓名' },
  { key: 'orderNo', label: '订单号' },
  { key: 'date', label: '日期' },
]

const COVER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#409eff"/><stop offset="1" stop-color="#7c4dff"/></linearGradient></defs><rect width="640" height="240" fill="url(#g)"/><text x="320" y="135" font-size="44" font-family="sans-serif" fill="#fff" text-anchor="middle">mtv-editor</text></svg>',
  )

/** 示例内容：覆盖常用格式 */
export const SAMPLE_HTML = `<h1 style="text-align: center">新版本发布说明</h1>
<p style="text-indent: 2em">本次更新带来了<strong>全新的编辑体验</strong>，支持<span style="color: #c00000">文字颜色</span>、<span style="background-color: #ffff00">背景高亮</span>以及<span style="font-family: KaiTi, &quot;Kaiti SC&quot;, serif">多种字体</span>。</p>
<h2>主要变化</h2>
<ol><li><p>工具栏按需配置</p></li><li><p>图片支持拖拽缩放与对齐</p></li><li><p>表格支持合并单元格</p></li></ol>
<blockquote><p>提示：选中图片或把光标放进表格，可以看到对应的操作菜单。</p></blockquote>
<table><tbody><tr><th><p>功能</p></th><th><p>桌面端</p></th><th><p>移动端</p></th></tr><tr><td><p>气泡菜单</p></td><td><p>支持</p></td><td><p>工具栏切换</p></td></tr><tr><td><p>图片上传</p></td><td><p>支持</p></td><td><p>支持</p></td></tr></tbody></table>
<img src="${COVER}" alt="cover" data-align="center" style="width: 60%; display: block; margin-left: auto; margin-right: auto">
<p>您好 <span data-variable="name">姓名</span>，您的订单 <span data-variable="orderNo">订单号</span> 已发货。更多信息见 <a href="https://tiptap.dev" target="_blank">Tiptap 官网</a>。</p>`

/**
 * 其他编辑器（如 wangEditor）常见的输出写法：段落级 style、px 字号、图片包在 <p> 里、百分比宽度。
 * 用来验证已有内容迁移过来后能否正确回显。
 */
export const LEGACY_HTML = `<h2 style="text-align: center;">春季徒步路线推荐</h2>
<p style="text-indent: 2em; line-height: 1.5;">春天来了，<span style="color: rgb(225, 60, 57);">本周末天气晴好</span>，适合出门走走。我们整理了<strong>三条入门路线</strong>，路程都在<span style="background-color: rgb(255, 245, 204);">10 公里以内</span>。</p>
<p style="text-indent: 2em;"><span style="font-size: 16px; font-family: 仿宋;">出发前请注意：</span></p>
<ul><li>携带足够的饮用水</li><li>穿着防滑的鞋子</li></ul>
<table style="width: auto;"><tbody><tr><th colSpan="1" rowSpan="1" width="auto">路线</th><th colSpan="1" rowSpan="1" width="auto">距离</th></tr><tr><td colSpan="1" rowSpan="1" width="auto">湖畔环线</td><td colSpan="1" rowSpan="1" width="auto">6 公里</td></tr></tbody></table>
<p><img src="${COVER}" alt="cover" data-href="" style="width: 30%;"/></p>
<p style="text-align: right;">户外小组</p>`
