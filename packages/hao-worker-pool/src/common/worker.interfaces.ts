export interface Runnable<Args extends unknown[] = unknown[], Result = unknown> {
  run: (...args: Args) => Result | Promise<Result>;
}

// Backward-compatible alias for previous typo.
export type Runnale<Args extends unknown[] = unknown[], Result = unknown> = Runnable<Args, Result>;

export class Thread<
  Name extends string = string,
  Args extends unknown[] = unknown[],
  Result = unknown,
> implements Runnable<Args, Result> {
  constructor(public name: Name) {}

  run(..._args: Args): Result | Promise<Result> {
    throw new Error('Thread.run must be implemented by subclass.');
  }
}

export interface WorkerPoolConfig {
  maxWorkerNum?: number;
}

export class WebpackWorker extends Worker {
  constructor() {
    super('');
  }
}

export interface WorkerConfig<Name extends string = string> {
  Worker: typeof WebpackWorker;
  // 线程是否是单例线程，如果是，线程的调用永远去最后一次调用的结果为准
  single?: boolean;
  name: Name;
}

export type WorkerConfigMap<Name extends string = string> = Partial<
  Record<Name, WorkerConfig<Name>>
>;
