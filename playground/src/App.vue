<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import DesktopDemo from './DesktopDemo.vue'
import MobileDemo from './MobileDemo.vue'

const page = ref(location.hash === '#/mobile' ? 'mobile' : 'desktop')
const sync = () => {
  page.value = location.hash === '#/mobile' ? 'mobile' : 'desktop'
}
onMounted(() => window.addEventListener('hashchange', sync))
onUnmounted(() => window.removeEventListener('hashchange', sync))
</script>

<template>
  <nav class="nav">
    <span class="brand">mtv-editor</span>
    <a href="#/" :class="{ active: page === 'desktop' }">桌面端 · Element Plus</a>
    <a href="#/mobile" :class="{ active: page === 'mobile' }">移动端 · Vant</a>
  </nav>
  <DesktopDemo v-if="page === 'desktop'" />
  <MobileDemo v-else />
</template>

<style>
body {
  margin: 0;
  background: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.nav {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 48px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  font-size: 14px;
}
.nav .brand {
  font-weight: 700;
}
.nav a {
  color: #606266;
  text-decoration: none;
}
.nav a.active {
  color: #409eff;
  font-weight: 600;
}
.code {
  max-height: 360px;
  margin: 0;
  padding: 12px;
  overflow: auto;
  border-radius: 4px;
  background: #f5f7fa;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
