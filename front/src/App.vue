<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import { zhCn } from 'element-plus/es/locale/index'
import { onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

onMounted(() => {
  appStore.initResizeListener()
})

onUnmounted(() => {
  appStore.cleanupResizeListener()
})
</script>
