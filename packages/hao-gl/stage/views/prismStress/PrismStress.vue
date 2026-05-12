<template>
  <div id="prism-stress-container"></div>
</template>

<script lang="ts" setup>
import { GLType } from '@/index';
import { onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { init } from './app';

defineOptions({
  name: 'PrismStressView',
});

const route = useRoute();

let dispose = () => {};
onMounted(() => {
  const prefix = route.matched[0]?.path ?? '';
  const glType = prefix.startsWith('/gpu') ? GLType.ThreejsGPU : GLType.ThreejsGL;
  const q = route.query.heavy;
  const useHeavySection = q === '1' || q === 'true';
  dispose = init(document.getElementById('prism-stress-container')!, {
    GLType: glType,
    useHeavySection,
  });
});

onBeforeUnmount(() => {
  dispose();
});
</script>

<style scoped lang="scss">
#prism-stress-container {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
