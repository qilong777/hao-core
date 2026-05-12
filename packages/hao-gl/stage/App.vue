<script setup lang="ts"></script>

<template>
  <div id="demo"></div>
  <!-- flex:1 + min-height:0 保证子路由（WebGPU canvas）能拿到非 0 高度，避免 0×0 swapchain -->
  <div class="stage-viewport">
    <router-view />
  </div>
</template>

<style lang="scss">
html,
body,
#app {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.stage-viewport {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

#demo {
  position: absolute;
}

* {
  margin: 0;
  padding: 0;
}
</style>
