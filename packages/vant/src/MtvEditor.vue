<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ActionSheet, Button, Dialog, Field, Icon, Popup, Stepper, showFailToast } from 'vant'
import {
  EditorContent, keepEditorFocus, mtvEditorEmits, mtvEditorProps, useMtvEditor,
  type MtvColorItem, type MtvInsertItem, type MtvItem, type MtvLinkItem, type MtvSelectItem, type MtvTableItem, type MtvToolbar,
} from '@mtv-editor/core'

defineOptions({ name: 'MtvEditor' })

/** 移动端默认工具栏：去掉字体、两端对齐、全屏等低频项 */
const MOBILE_TOOLBAR: MtvToolbar = [
  ['undo', 'redo'],
  ['heading', 'fontSize', 'bold', 'italic', 'underline', 'strike', 'color', 'backgroundColor'],
  ['alignLeft', 'alignCenter', 'alignRight', 'indent', 'lineHeight'],
  ['bulletList', 'orderedList', 'blockquote', 'horizontalRule'],
  ['link', 'image', 'video', 'file', 'table'],
  ['clearFormat'],
]

const props = defineProps({
  ...mtvEditorProps,
  /** 编辑区最小高度，内容多时随内容增高 */
  minHeight: { type: String, default: '200px' },
  /** 工具栏吸顶时距顶部的距离，页面有固定导航栏时设为导航栏高度 */
  stickyOffset: { type: String, default: '0px' },
})
const emit = defineEmits(mtvEditorEmits)

const ctx = useMtvEditor(props, emit, {
  onError: (message) => showFailToast(message),
  defaultToolbar: MOBILE_TOOLBAR,
})
const { editor, toolbar, imageMenu, tableMenu, context, uploading } = ctx

defineExpose(ctx.expose)

// ---------- 工具栏：选中图片 / 光标在表格内时切换为对应操作 ----------

const showMain = ref(false)
watch(context, () => {
  showMain.value = false
})
const contextItems = computed(() => {
  if (showMain.value) return null
  if (context.value === 'image') return imageMenu.value
  if (context.value === 'table') return tableMenu.value
  return null
})

function selectLabel(item: MtvSelectItem) {
  const v = item.value()
  return item.options.find((o) => o.value === v)?.label || v || item.placeholder
}

// ---------- 弹层 ----------

// 当前操作的工具项与弹层显隐分开存：Vant 的 ActionSheet/Dialog 先触发 update:show(false)
// 再触发 select/confirm，如果关闭时就清空工具项，选择回调里就拿不到了
const selectItem = ref<MtvSelectItem | null>(null)
const colorItem = ref<MtvColorItem | null>(null)
const linkItem = ref<MtvLinkItem | null>(null)
const tableItem = ref<MtvTableItem | null>(null)
const insertItem = ref<MtvInsertItem | null>(null)
const sheet = ref<'select' | 'color' | 'link' | 'table' | 'insert' | null>(null)
const linkValue = ref('')
const insertUrl = ref('')
const insertInvalid = ref(false)
const tableSize = ref({ rows: 3, cols: 3 })

function onTap(item: MtvItem) {
  switch (item.type) {
    case 'button':
      item.run()
      break
    case 'select':
      selectItem.value = item
      sheet.value = 'select'
      break
    case 'color':
      colorItem.value = item
      sheet.value = 'color'
      break
    case 'link':
      linkValue.value = item.value()
      linkItem.value = item
      sheet.value = 'link'
      break
    case 'table':
      tableSize.value = { rows: 3, cols: 3 }
      tableItem.value = item
      sheet.value = 'table'
      break
    case 'insert':
      insertUrl.value = ''
      insertInvalid.value = false
      insertItem.value = item
      sheet.value = 'insert'
      break
  }
}

const selectActions = computed(() => {
  const item = selectItem.value
  if (!item) return []
  const current = item.value()
  return [
    ...(item.clearable ? [{ name: item.clearLabel, value: '' }] : []),
    ...item.options.map((o) => ({ name: o.label, value: o.value })),
  ].map((a) => ({ ...a, color: a.value === current ? 'var(--van-primary-color)' : undefined }))
})
function onSelectAction(_action: unknown, index: number) {
  const picked = selectActions.value[index]
  if (selectItem.value && picked) selectItem.value.set(picked.value || null)
}

function pickColor(color: string | null) {
  colorItem.value?.set(color)
  sheet.value = null
}

function confirmLink() {
  linkItem.value?.set(linkValue.value)
}

function confirmTable() {
  tableItem.value?.insert(tableSize.value.rows, tableSize.value.cols)
  sheet.value = null
}

// 地址无效时阻止对话框关闭，提示文字变为错误样式
function beforeInsertClose(action: string) {
  if (action !== 'confirm' || !insertItem.value) return true
  const ok = insertItem.value.insert(insertUrl.value)
  insertInvalid.value = !ok
  return ok
}

function uploadLocal() {
  const item = insertItem.value
  sheet.value = null
  item?.upload?.()
}

function onShowChange(show: boolean) {
  if (!show) sheet.value = null
}

const isActive = (item: MtvItem) => (item.type === 'button' || item.type === 'link' ? item.isActive() : false)
const isDisabled = (item: MtvItem) => (item.type === 'button' ? item.isDisabled() : false)
</script>

<template>
  <div class="mtv-editor mtv-vant" :class="{ 'is-readonly': readOnly }">
    <div
      v-if="editor && !readOnly"
      class="mtv-toolbar"
      :style="{ top: stickyOffset }"
      @mousedown="keepEditorFocus"
    >
      <!-- 图片 / 表格专属操作 -->
      <template v-if="contextItems">
        <button type="button" class="mtv-btn mtv-btn-back" title="返回常用工具" @click="showMain = true">
          <Icon name="arrow-left" />
          <span>{{ context === 'image' ? '图片' : '表格' }}</span>
        </button>
        <span class="mtv-sep" />
        <button
          v-for="item in contextItems"
          :key="item.name"
          type="button"
          class="mtv-btn"
          :class="{ 'is-active': isActive(item) }"
          :title="item.title"
          :disabled="isDisabled(item)"
          @click="onTap(item)"
        >
          <component :is="item.icon" v-if="item.icon" class="mtv-icon" />
          <span v-else>{{ item.text }}</span>
        </button>
      </template>

      <!-- 常用工具 -->
      <template v-else>
        <template v-for="(group, gi) in toolbar" :key="gi">
          <span v-if="gi > 0" class="mtv-sep" />
          <button
            v-for="item in group"
            :key="item.name"
            type="button"
            class="mtv-btn"
            :class="{ 'is-active': isActive(item), 'is-select': item.type === 'select' && !item.icon }"
            :title="item.title"
            :disabled="isDisabled(item)"
            @click="onTap(item)"
          >
            <template v-if="item.type === 'select' && !item.icon">
              <span>{{ selectLabel(item) }}</span>
              <Icon name="arrow-down" class="mtv-caret" />
            </template>
            <template v-else>
              <component :is="item.icon" v-if="item.icon" class="mtv-icon" />
              <span v-else>{{ item.text }}</span>
              <span
                v-if="item.type === 'color'"
                class="mtv-color-bar"
                :style="{ background: item.value() || 'transparent' }"
              />
            </template>
          </button>
        </template>
      </template>
    </div>

    <div v-if="uploading" class="mtv-uploading">正在上传 {{ uploading }} 个文件…</div>

    <EditorContent :editor="editor" class="mtv-body" :style="readOnly ? undefined : { minHeight }" />

    <!-- 单选：标题、字号、行高 -->
    <ActionSheet
      :show="sheet === 'select'"
      :title="selectItem?.title"
      :actions="selectActions"
      cancel-text="取消"
      close-on-click-action
      teleport="body"
      @update:show="onShowChange"
      @select="onSelectAction"
    />

    <!-- 颜色 -->
    <Popup
      :show="sheet === 'color'"
      position="bottom"
      round
      teleport="body"
      @update:show="onShowChange"
    >
      <div class="mtv-vant-sheet">
        <div class="mtv-vant-sheet-title">{{ colorItem?.title }}</div>
        <div class="mtv-vant-colors">
          <span
            v-for="c in colorItem?.colors"
            :key="c"
            class="mtv-vant-color"
            :class="{ 'is-current': colorItem?.value() === c }"
            :style="{ background: c }"
            @click="pickColor(c)"
          />
        </div>
        <Button block plain @click="pickColor(null)">清除颜色</Button>
      </div>
    </Popup>

    <!-- 链接 -->
    <Dialog
      :show="sheet === 'link'"
      title="链接"
      show-cancel-button
      teleport="body"
      @update:show="onShowChange"
      @confirm="confirmLink"
    >
      <Field v-model="linkValue" placeholder="https://" clearable class="mtv-vant-field" />
      <div class="mtv-vant-tip">留空则移除链接</div>
    </Dialog>

    <!-- 按地址插入：图片、视频 -->
    <Dialog
      :show="sheet === 'insert'"
      :title="insertItem?.title"
      show-cancel-button
      confirm-button-text="插入"
      teleport="body"
      :before-close="beforeInsertClose"
      @update:show="onShowChange"
    >
      <Field
        v-model="insertUrl"
        :placeholder="insertItem?.placeholder"
        clearable
        class="mtv-vant-field"
        @update:model-value="insertInvalid = false"
      />
      <div class="mtv-vant-tip" :class="{ 'is-error': insertInvalid }">{{ insertItem?.tip }}</div>
      <div v-if="insertItem?.upload" class="mtv-vant-upload">
        <Button size="small" plain type="primary" icon="photograph" @click="uploadLocal">
          {{ insertItem.uploadText }}
        </Button>
      </div>
    </Dialog>

    <!-- 插入表格 -->
    <Popup
      :show="sheet === 'table'"
      position="bottom"
      round
      teleport="body"
      @update:show="onShowChange"
    >
      <div class="mtv-vant-sheet">
        <div class="mtv-vant-sheet-title">插入表格</div>
        <div class="mtv-vant-row">
          <span>行数</span>
          <Stepper v-model="tableSize.rows" :min="1" :max="tableItem?.maxRows ?? 8" integer />
        </div>
        <div class="mtv-vant-row">
          <span>列数</span>
          <Stepper v-model="tableSize.cols" :min="1" :max="tableItem?.maxCols ?? 8" integer />
        </div>
        <Button type="primary" block round @click="confirmTable">插入</Button>
      </div>
    </Popup>
  </div>
</template>
