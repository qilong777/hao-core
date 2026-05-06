import { GL, GLType } from '@/index';

/**
 * 工厂方法：根据当前路由前缀（/gl 或 /gpu）创建对应的 GL 实例。
 * 每个页面 init 时调用一次，避免共享单例带来的状态串扰。
 */
export function createGl(type: GLType = GLType.ThreejsGL) {
  return new GL(type);
}
