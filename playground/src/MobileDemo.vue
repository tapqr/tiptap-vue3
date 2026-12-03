<script setup lang="ts">
import { ref } from 'vue'
import { Button, Cell, CellGroup, Switch } from 'vant'
import { MtvEditor, type MtvEditorExpose } from '@mtv-editor/vant'
import { LEGACY_HTML, SAMPLE_HTML, VARIABLES, mockUploadFile, mockUploadImage } from './shared'

const content = ref(SAMPLE_HTML)
const readOnly = ref(false)
const editorRef = ref<MtvEditorExpose>()
</script>

<template>
  <div class="mobile">
    <MtvEditor
      ref="editorRef"
      v-model="content"
      :read-only="readOnly"
      :upload-image="mockUploadImage"
      :upload-file="mockUploadFile"
      min-height="300px"
    />

    <CellGroup inset title="演示" class="controls">
      <Cell title="只读">
        <template #right-icon><Switch v-model="readOnly" size="20px" /></template>
      </Cell>
      <Cell title="内容">
        <template #value>
          <div class="btns">
            <Button size="mini" @click="content = SAMPLE_HTML">示例</Button>
            <Button size="mini" @click="content = LEGACY_HTML">旧内容</Button>
            <Button size="mini" @click="content = ''">清空</Button>
          </div>
        </template>
      </Cell>
      <Cell title="插入变量">
        <template #value>
          <div class="btns">
            <Button
              v-for="v in VARIABLES"
              :key="v.key"
              size="mini"
              :disabled="readOnly"
              @click="editorRef?.insertVariable(v)"
            >{{ v.label }}</Button>
          </div>
        </template>
      </Cell>
    </CellGroup>
  </div>
</template>

<style scoped>
.mobile {
  max-width: 480px;
  min-height: calc(100vh - 49px);
  margin: 0 auto;
  padding-bottom: 24px;
  background: #f7f8fa;
}
.controls {
  margin-top: 12px;
}
.btns {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}
</style>
