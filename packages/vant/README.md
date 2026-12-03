# @mtv-editor/vant

mtv-editor 的移动端组件，UI 基于 Vant 4。

```bash
npm i @mtv-editor/vant vant
```

```vue
<script setup>
import { MtvEditor } from '@mtv-editor/vant'
import '@mtv-editor/vant/style.css'
</script>

<template>
  <MtvEditor v-model="html" :upload-image="uploadImage" />
</template>
```

文档见仓库根目录 README。
