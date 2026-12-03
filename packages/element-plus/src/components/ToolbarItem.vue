<script setup lang="ts">
import { ref } from 'vue'
import {
  ElSelect, ElOption, ElPopover, ElDropdown, ElDropdownMenu, ElDropdownItem, ElMessageBox,
} from 'element-plus'
import type { MtvItem } from '@mtv-editor/core'

const props = defineProps<{ item: MtvItem }>()

const popoverVisible = ref(false)
const hover = ref({ rows: 0, cols: 0 })

function onSelect(value: string | number | boolean | undefined | null) {
  if (props.item.type !== 'select') return
  props.item.set(value === '' || value == null ? null : String(value))
}

function pickColor(color: string | null) {
  if (props.item.type !== 'color') return
  props.item.set(color)
  popoverVisible.value = false
}

function insertTable(rows: number, cols: number) {
  if (props.item.type !== 'table') return
  props.item.insert(rows, cols)
  popoverVisible.value = false
  hover.value = { rows: 0, cols: 0 }
}

async function editLink() {
  if (props.item.type !== 'link') return
  try {
    const { value } = await ElMessageBox.prompt('链接地址（留空则移除链接）', '链接', {
      inputValue: props.item.value(),
      inputPlaceholder: 'https://',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
    props.item.set(value)
  } catch {
    // 取消
  }
}
</script>

<template>
  <!-- 按钮 -->
  <button
    v-if="item.type === 'button'"
    type="button"
    class="mtv-btn"
    :class="{ 'is-active': item.isActive(), 'is-text': !item.icon }"
    :title="item.title"
    :disabled="item.isDisabled()"
    @click="item.run()"
  >
    <component :is="item.icon" v-if="item.icon" class="mtv-icon" />
    <span v-else>{{ item.text }}</span>
  </button>

  <!-- 带图标的选择项：图标下拉 -->
  <el-dropdown v-else-if="item.type === 'select' && item.icon" trigger="click" @command="onSelect">
    <button type="button" class="mtv-btn" :class="{ 'is-active': !!item.value() }" :title="item.title">
      <component :is="item.icon" class="mtv-icon" />
    </button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-if="item.clearable" command="">{{ item.clearLabel }}</el-dropdown-item>
        <el-dropdown-item
          v-for="opt in item.options"
          :key="opt.value"
          :command="opt.value"
          :class="{ 'mtv-dropdown-current': item.value() === opt.value }"
        >
          <span :style="opt.style">{{ opt.label }}</span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>

  <!-- 选择项：下拉框 -->
  <el-select
    v-else-if="item.type === 'select'"
    class="mtv-select"
    size="small"
    :style="{ width: `${item.width ?? 90}px` }"
    :title="item.title"
    :placeholder="item.placeholder"
    :clearable="item.clearable"
    :model-value="item.value()"
    @change="onSelect"
  >
    <el-option v-for="opt in item.options" :key="opt.value" :label="opt.label" :value="opt.value">
      <span :style="opt.style">{{ opt.label }}</span>
    </el-option>
  </el-select>

  <!-- 颜色 -->
  <el-popover
    v-else-if="item.type === 'color'"
    v-model:visible="popoverVisible"
    trigger="click"
    placement="bottom-start"
    :width="196"
    :show-arrow="false"
  >
    <template #reference>
      <button type="button" class="mtv-btn mtv-btn-color" :title="item.title">
        <component :is="item.icon" class="mtv-icon" />
        <span class="mtv-color-bar" :style="{ background: item.value() || 'transparent' }" />
      </button>
    </template>
    <div class="mtv-color-grid" @mousedown.prevent>
      <span
        v-for="c in item.colors"
        :key="c"
        class="mtv-color-cell"
        :style="{ background: c }"
        :title="c"
        @click="pickColor(c)"
      />
    </div>
    <button type="button" class="mtv-color-clear" @mousedown.prevent @click="pickColor(null)">清除颜色</button>
  </el-popover>

  <!-- 链接 -->
  <button
    v-else-if="item.type === 'link'"
    type="button"
    class="mtv-btn"
    :class="{ 'is-active': item.isActive() }"
    :title="item.title"
    @click="editLink"
  >
    <component :is="item.icon" class="mtv-icon" />
  </button>

  <!-- 插入表格 -->
  <el-popover
    v-else-if="item.type === 'table'"
    v-model:visible="popoverVisible"
    trigger="click"
    placement="bottom-start"
    width="auto"
    :show-arrow="false"
  >
    <template #reference>
      <button type="button" class="mtv-btn" :title="item.title">
        <component :is="item.icon" class="mtv-icon" />
      </button>
    </template>
    <div class="mtv-table-grid" @mousedown.prevent @mouseleave="hover = { rows: 0, cols: 0 }">
      <div v-for="r in item.maxRows" :key="r" class="mtv-table-grid-row">
        <span
          v-for="c in item.maxCols"
          :key="c"
          class="mtv-table-grid-cell"
          :class="{ 'is-active': r <= hover.rows && c <= hover.cols }"
          @mouseenter="hover = { rows: r, cols: c }"
          @click="insertTable(r, c)"
        />
      </div>
    </div>
    <div class="mtv-table-grid-tip">{{ hover.rows ? `${hover.rows} 行 × ${hover.cols} 列` : '选择表格大小' }}</div>
  </el-popover>
</template>
