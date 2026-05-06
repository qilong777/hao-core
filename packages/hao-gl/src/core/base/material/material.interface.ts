import type { MaterialType, materialDefaultOptions } from './material.constant';

export type IMaterialOptionsMap = typeof materialDefaultOptions;

type getOptionType<T extends MaterialType> = ReturnType<() => IMaterialOptionsMap[T]>;

export type IMaterialDefaultOptions<T extends MaterialType> = getOptionType<T>;

export type IMaterialOptions<T extends MaterialType> = Partial<getOptionType<T>>;

export interface IMaterialParams<T extends MaterialType = MaterialType> {
  type: T;
  options: IMaterialOptions<T>;
}
