<template>
  <div id="container"></div>
</template>
<script lang="ts" setup>
import { GLType } from '@/index';
import { onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { init } from './app';

defineOptions({
  name: 'PavingView',
});

const route = useRoute();

let dispose = () => {};
onMounted(async () => {
  const prefix = route.matched[0]?.path ?? '';
  const glType = prefix.startsWith('/gpu') ? GLType.ThreejsGPU : GLType.ThreejsGL;
  dispose = await init(document.getElementById('container')!, { GLType: glType });
});

onBeforeUnmount(() => {
  dispose();
});
</script>
<style scoped lang="scss">
#container {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
