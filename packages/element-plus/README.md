# @mtv-editor/element-plus

mtv-editor 的桌面端组件，UI 基于 Element Plus。

```bash
npm i @mtv-editor/element-plus element-plus
```

```vue
<script setup>
import { MtvEditor } from '@mtv-editor/element-plus'
import '@mtv-editor/element-plus/style.css'
</script>

<template>
  <MtvEditor v-model="html" :upload-image="uploadImage" />
</template>
```

文档见仓库根目录 README。
