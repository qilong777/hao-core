<script setup lang="ts"></script>

<template>
  <div id="demo"></div>
  <router-view></router-view>
</template>

<style lang="scss">
html,
body,
#app {
  width: 100%;
  height: 100%;
}

#demo {
  position: absolute;
}

* {
  margin: 0;
  padding: 0;
}
</style>
