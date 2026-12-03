<script setup lang="ts">
import { ref } from 'vue'
import { ElButton, ElSwitch, ElTabs, ElTabPane } from 'element-plus'
import { MtvEditor, type MtvEditorExpose } from '@mtv-editor/element-plus'
import { CHINESE_FONT_SIZES, DEFAULT_FONT_SIZES } from '@mtv-editor/core'
import { LEGACY_HTML, SAMPLE_HTML, VARIABLES, mockUploadFile, mockUploadImage } from './shared'

const content = ref(SAMPLE_HTML)
const readOnly = ref(false)
const chineseSizes = ref(false)
const editorRef = ref<MtvEditorExpose>()
const tab = ref('preview')

// 外部赋值不会触发 v-model 回写，"输出 HTML" 直接读编辑器，展示 Tiptap 解析后的真实结果
const outputHtml = () => editorRef.value?.getEditor()?.getHTML() ?? ''
</script>

<template>
  <div class="desktop">
    <div class="bar">
      <el-switch v-model="readOnly" active-text="只读" />
      <el-switch v-model="chineseSizes" active-text="中文字号" />
      <el-button size="small" @click="content = SAMPLE_HTML">示例内容</el-button>
      <el-button size="small" @click="content = LEGACY_HTML">旧编辑器内容</el-button>
      <el-button size="small" @click="content = ''">清空</el-button>
      <span class="bar-label">插入变量：</span>
      <el-button
        v-for="v in VARIABLES"
        :key="v.key"
        size="small"
        :disabled="readOnly"
        @click="editorRef?.insertVariable(v)"
      >{{ v.label }}</el-button>
    </div>

    <MtvEditor
      ref="editorRef"
      v-model="content"
      :read-only="readOnly"
      :upload-image="mockUploadImage"
      :upload-file="mockUploadFile"
      :font-sizes="chineseSizes ? CHINESE_FONT_SIZES : DEFAULT_FONT_SIZES"
      height="460px"
    />

    <el-tabs v-model="tab" class="panel">
      <el-tab-pane label="编辑器外展示（.mtv-content）" name="preview">
        <div class="mtv-content" v-html="content" />
      </el-tab-pane>
      <el-tab-pane label="输出 HTML" name="html" lazy>
        <pre class="code">{{ tab === 'html' ? outputHtml() : '' }}</pre>
      </el-tab-pane>
      <el-tab-pane label="v-model" name="model">
        <pre class="code">{{ content }}</pre>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.desktop {
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px 16px 40px;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin-bottom: 12px;
}
.bar .el-button + .el-button {
  margin-left: 0;
}
.bar-label {
  margin-left: 8px;
  color: #909399;
  font-size: 13px;
}
.panel {
  margin-top: 16px;
  padding: 0 16px 16px;
  border-radius: 4px;
  background: #fff;
}
</style>
