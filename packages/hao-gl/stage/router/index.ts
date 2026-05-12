import { createRouter, createWebHistory } from 'vue-router';

const homeView = () => import('stage/views/home/Home.vue');
const pavingView = () => import('stage/views/paving/Paving.vue');
const prismStressView = () => import('stage/views/prismStress/PrismStress.vue');
const prismInstancedStressView = () =>
  import('stage/views/prismInstancedStress/PrismInstancedStress.vue');
const shaderPavingView = () => import('stage/views/shaderPaving/ShaderPaving.vue');
const layout = () => import('stage/views/layout/AppLayout.vue');

const sharedChildren = [
  { path: '', redirect: 'shaderPaving' },
  { path: 'home', name: 'home', component: homeView },
  { path: 'paving', name: 'paving', component: pavingView },
  { path: 'prismStress', name: 'prismStress', component: prismStressView },
  {
    path: 'prismInstancedStress',
    name: 'prismInstancedStress',
    component: prismInstancedStressView,
  },
  { path: 'shaderPaving', name: 'shaderPaving', component: shaderPavingView },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/gl/shaderPaving' },
    {
      path: '/gl',
      component: layout,
      // GL 模式：复用同一组页面，由页面内 useRoute 推断 GLType
      children: sharedChildren.map(child => ({ ...child, name: child.name && `gl-${child.name}` })),
    },
    {
      path: '/gpu',
      component: layout,
      children: sharedChildren.map(child => ({
        ...child,
        name: child.name && `gpu-${child.name}`,
      })),
    },
  ],
});

export default router;
