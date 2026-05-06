<template>
  <div id="container"></div>
</template>
<script lang="ts" setup>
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
  const GLType = prefix.startsWith('/gpu') ? GLType.ThreejsGPU : GLType.ThreejsGL;
  dispose = await init(document.getElementById('container')!, { GLType });
});

onBeforeUnmount(() => {
  dispose();
});
</script>
<style scoped lang="scss">
#container {
  width: 100%;
  height: 100%;
}
</style>
