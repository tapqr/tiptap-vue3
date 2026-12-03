/** 弹出系统文件选择框 */
export function pickFiles(accept: string, multiple: boolean): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = multiple
    input.onchange = () => resolve(Array.from(input.files || []))
    input.click()
  })
}

/**
 * 绑定在工具栏容器的 mousedown 上：点击按钮时不让编辑器失焦，选区高亮也不会闪烁。
 * 只拦截 button，下拉框等需要自己获得焦点的控件不受影响。
 */
export function keepEditorFocus(e: MouseEvent): void {
  if ((e.target as HTMLElement | null)?.closest('button')) e.preventDefault()
}

/**
 * 是否为可插入的图片 / 视频地址：http(s)://、协议相对的 //，或站内绝对路径 /。
 * 不接受 javascript:、data: 等其他协议。
 */
export function isMediaUrl(url: string): boolean {
  return /^(https?:)?\/\/[^\s/]+\S*$/i.test(url) || /^\/(?!\/)\S*$/.test(url)
}
