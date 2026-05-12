<template>
  <div class="app-layout">
    <header class="app-header">
      <el-segmented
        :model-value="currentMode"
        :options="modeOptions"
        size="small"
        @change="onModeChange"
      />
      <nav class="app-nav">
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="`/${currentMode}/${item.name}`"
          class="app-nav__link"
        >
          {{ item.label }}
        </router-link>
      </nav>
      <span v-if="!gpuAvailable" class="app-warning">
        WebGPU 不可用，GPU 模式将自动回退到 WebGL
      </span>
    </header>
    <main class="app-main">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

defineOptions({
  name: 'AppLayout',
});

const route = useRoute();
const router = useRouter();

const modeOptions = [
  { label: 'GL', value: 'gl' },
  { label: 'GPU', value: 'gpu' },
];

const navItems = [
  { name: 'home', label: 'Home' },
  { name: 'paving', label: 'Paving' },
  { name: 'prismStress', label: 'prismStress' },
  { name: 'prismInstancedStress', label: '100k Instanced' },
  { name: 'shaderPaving', label: 'ShaderPaving' },
];

// 当前模式由路由前缀派生：/gl/* → gl，/gpu/* → gpu
const currentMode = computed(() => (route.matched[0]?.path === '/gpu' ? 'gpu' : 'gl'));

// WebGPU 是否可用：window.navigator.gpu 存在即认为可用
const gpuAvailable = typeof navigator !== 'undefined' && (navigator as any).gpu != null;

function onModeChange(value: string | number | boolean) {
  const nextMode = String(value);
  // 只替换第一段路径前缀（gl ↔ gpu），保留页面路径
  const segments = route.path.split('/').filter(Boolean);
  segments[0] = nextMode;
  router.push('/' + segments.join('/'));
}
</script>

<style scoped lang="scss">
.app-layout {
  position: relative;

  display: flex;
  flex: 1;
  flex-direction: column;

  width: 100%;
  height: 100%;
  min-height: 0;
}

.app-header {
  position: absolute;
  z-index: 10;
  top: 8px;
  right: 8px;
  left: 8px;

  display: flex;
  gap: 16px;
  align-items: center;

  padding: 6px 10px;

  background: rgb(255 255 255 / 85%);
  border-radius: 6px;
  box-shadow: 0 1px 3px rgb(0 0 0 / 12%);
}

.app-nav {
  display: flex;
  gap: 8px;
}

.app-nav__link {
  padding: 4px 8px;
  color: #303133;
  text-decoration: none;
  border-radius: 4px;

  &.router-link-active {
    color: #fff;
    background: #409eff;
  }
}

.app-warning {
  margin-left: auto;
  font-size: 12px;
  color: #e6a23c;
}

.app-main {
  display: flex;
  flex: 1;
  flex-direction: column;

  width: 100%;
  min-height: 0;
}
</style>
