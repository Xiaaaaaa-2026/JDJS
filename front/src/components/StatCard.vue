<template>
  <el-card class="stat-card shadow-sm hover:shadow-md transition-shadow">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-sm text-gray-500">{{ title }}</p>
        <p class="text-2xl font-bold mt-2">{{ value }}</p>
        <p v-if="suffix" class="text-sm text-gray-400 mt-1">{{ suffix }}</p>
      </div>
      <div
        class="icon-wrapper rounded-full p-3"
        :style="{ backgroundColor: color + '15' }"
      >
        <el-icon :size="28" :style="{ color: color }">
          <component :is="icon" />
        </el-icon>
      </div>
    </div>
    <div v-if="trend" class="mt-3 flex items-center text-sm">
      <span :class="trend > 0 ? 'text-success' : 'text-error'" class="flex items-center">
        <el-icon :size="16">
          <component :is="trend > 0 ? SortUp : SortDown" />
        </el-icon>
        {{ Math.abs(trend) }}%
      </span>
      <span class="text-gray-400 ml-2">较上月</span>
    </div>
  </el-card>
</template>

<script setup>
import { SortUp, SortDown } from '@element-plus/icons-vue'

defineProps({
  title: String,
  value: [String, Number],
  suffix: String,
  icon: Object,
  color: {
    type: String,
    default: '#1890ff'
  },
  trend: Number
})
</script>

<style scoped>
.stat-card {
  border-radius: 8px;
}
.icon-wrapper {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>