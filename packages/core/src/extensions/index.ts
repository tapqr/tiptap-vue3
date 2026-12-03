import type { AnyExtension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { TextStyle, Color, BackgroundColor, FontFamily, FontSize } from '@tiptap/extension-text-style'
import TextAlign from '@tiptap/extension-text-align'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import { Placeholder, CharacterCount } from '@tiptap/extensions'

import { ParagraphFormat } from './paragraph-format'
import { MtvImage } from './image'
import { FileDropPaste } from './file-drop-paste'
import { Variable } from './variable'
import { Video } from './video'
import { DEFAULT_HEADING_LEVELS } from '../defaults'

export { ParagraphFormat, MtvImage, FileDropPaste, Variable, Video }
export type { ParagraphFormatOptions } from './paragraph-format'
export type { MtvImageAlign } from './image'
export type { FileDropPasteOptions } from './file-drop-paste'

export interface CreateExtensionsOptions {
  placeholder?: string
  /** 粘贴/拖入图片时的回调 */
  onFiles?: (files: File[], pos: number) => void
}

/** 编辑器默认扩展集合 */
export function createExtensions({ placeholder = '', onFiles }: CreateExtensionsOptions = {}): AnyExtension[] {
  return [
    StarterKit.configure({
      heading: { levels: [...DEFAULT_HEADING_LEVELS] },
      code: false,
      codeBlock: false,
      link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
    }),
    TextStyle,
    Color,
    BackgroundColor,
    FontFamily,
    FontSize,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ParagraphFormat,
    MtvImage,
    Video,
    Table.configure({ resizable: true, cellMinWidth: 60 }),
    TableRow,
    TableHeader,
    TableCell,
    Variable,
    FileDropPaste.configure({ onFiles: onFiles ?? null }),
    Placeholder.configure({ placeholder }),
    CharacterCount,
  ]
}
