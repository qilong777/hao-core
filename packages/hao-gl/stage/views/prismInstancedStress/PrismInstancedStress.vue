<template>
  <div id="prism-instanced-stress-container"></div>
</template>

<script lang="ts" setup>
import { GLType } from '@/index';
import { onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { INSTANCED_PRISM_STRESS_COUNT, INSTANCED_PRISM_STRESS_COUNT_MAX, init } from './app';

defineOptions({
  name: 'PrismInstancedStressView',
});

const route = useRoute();

let dispose = () => {};
onMounted(() => {
  const prefix = route.matched[0]?.path ?? '';
  const glType = prefix.startsWith('/gpu') ? GLType.ThreejsGPU : GLType.ThreejsGL;

  const raw = route.query.count;
  let count = INSTANCED_PRISM_STRESS_COUNT;
  if (raw != null && raw !== '') {
    const n = Number.parseInt(String(raw), 10);
    if (Number.isFinite(n) && n > 0) {
      count = Math.min(n, INSTANCED_PRISM_STRESS_COUNT_MAX);
    }
  }

  dispose = init(document.getElementById('prism-instanced-stress-container')!, {
    GLType: glType,
    count,
  });
});

onBeforeUnmount(() => {
  dispose();
});
</script>

<style scoped lang="scss">
#prism-instanced-stress-container {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
