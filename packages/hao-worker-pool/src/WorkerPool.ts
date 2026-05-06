/* eslint-disable no-loop-func */
import * as Comlink from 'comlink';
import WorkerWrapper from './model/WorkerWrapper';

import {
  Thread,
  WorkerConfig,
  WorkerConfigMap,
  WorkerPoolConfig,
} from './common/worker.interfaces';

/**
 * worker池
 */

type BusyCallBack<T, K> = (worker: Comlink.Remote<T>) => Promise<K>;

type WorkerWaiter<T extends Thread, Name extends string> = {
  config: WorkerConfig<Name>;
  sameNameOnly: boolean;
  resolve: (worker: WorkerWrapper<T, Name>) => void;
  reject: (error: Error) => void;
};

export class WorkerPool<Name extends string = string> {
  // 最大worker数
  private maxWorkerNum = typeof navigator === 'undefined' ? 8 : navigator.hardwareConcurrency || 8;

  // worker队列
  private workerQueue: WorkerWrapper<any, Name>[] = [];

  // worker等待队列
  private waitingQueue: Array<WorkerWaiter<any, Name>> = [];

  private workerConfigMap: WorkerConfigMap<Name> = {};

  // 注入worker的配置
  public inject(config: WorkerConfig<Name>) {
    if (this.workerConfigMap[config.name]) {
      console.log(`${config.name}已经注册`);
      return;
    }
    this.workerConfigMap[config.name] = config;
  }

  // 设置配置项
  public setConfig(config: WorkerPoolConfig) {
    this.maxWorkerNum = config.maxWorkerNum || this.maxWorkerNum;
  }

  public clear(name?: Name) {
    this.rejectWaiters(
      new Error(name ? `name为${name}的等待任务已被清理` : 'WorkerPool has been cleared.'),
      name,
    );

    const workersToClose = name
      ? this.workerQueue.filter(worker => worker.getName() === name)
      : [...this.workerQueue];

    workersToClose.forEach(worker => this.closeWorker(worker, false));
  }

  public dispose() {
    this.rejectWaiters(new Error('WorkerPool has been disposed.'));
    this.clear();
    this.workerConfigMap = {};
  }

  /**
   * @deprecated 如果参数有多个，在内部调用其他的方法返回Promise<pending>，暂时先用executeWithCB
   * 执行一个线程,调用thread的run方法
   * @param name 注册的worker名
   * @param args 参数
   * @returns 返回值
   * T: worker的接口
   * K: 返回值类型
   */
  public async execute<T extends Thread, K>(name: Name, ...args: any[]) {
    return this.executeWithCB<T, K>(name, async thread => (await thread.run(...args)) as K);
  }

  /**
   * 执行一个线程,调用回调函数cb方法
   * @param name 注册的worker名
   * @param cb 回调函数
   * @returns 返回值
   * T: worker的接口
   * K: 返回值类型
   */
  public async executeWithCB<T extends Thread, K>(name: Name, cb: BusyCallBack<T, K>): Promise<K> {
    const config = this.workerConfigMap[name];
    if (!config) {
      throw new Error(`name为${name}的thread没有注册`);
    }
    let workerWrapper: WorkerWrapper<T> | undefined = this.tryGetNormalWorkerWrapper(config);
    if (!workerWrapper) {
      workerWrapper = await this.forceGetNormalWorkerWrapper(config);
    }
    if (!workerWrapper) {
      throw new Error('worker获取异常');
    }
    workerWrapper.intoBusyState();
    try {
      const res = await cb(workerWrapper.getCWorker());
      return res;
    } finally {
      workerWrapper.intoNormalState();
      this.drainWaiters();
    }
  }

  // 根据config获取空闲且相同的Worker
  private tryGetNormalWorkerWrapper(config: WorkerConfig<Name>) {
    const workerWrapper = this.workerQueue.find(
      ele => ele.getName() === config.name && ele.isNormal(),
    );
    if (workerWrapper) {
      workerWrapper.intoReserveState();
    }

    return workerWrapper;
  }

  // 强制的获取worker
  private async forceGetNormalWorkerWrapper<T extends Thread>(
    config: WorkerConfig<Name>,
  ): Promise<WorkerWrapper<T, Name>> {
    // 线程为单例线程，且队列中存在该单例线程
    if (config.single && this.workerQueue.find(ele => ele.getName() === config.name)) {
      return this.waitForWorker(config, true);
    }
    // worker队列满了
    if (this.workerQueue.length >= this.maxWorkerNum) {
      return this.waitForWorker(config, false);
    }

    return this.createWorker<T>(config);
  }

  // 创建worker
  private createWorker<T extends Thread>(config: WorkerConfig<Name>): WorkerWrapper<T, Name> {
    const MyWorker = config.Worker;
    const instance = new WorkerWrapper<T, Name>(new MyWorker(), config.name);
    instance.intoReserveState();
    this.workerQueue.push(instance);
    return instance;
  }

  private waitForWorker<T extends Thread>(
    config: WorkerConfig<Name>,
    sameNameOnly: boolean,
  ): Promise<WorkerWrapper<T, Name>> {
    return new Promise((resolve, reject) => {
      if (config.single) {
        const replacedWaiters = this.waitingQueue.filter(
          waiter => waiter.config.name === config.name,
        );
        replacedWaiters.forEach(waiter =>
          waiter.reject(new Error(`name为${config.name}的等待任务已被新的单例任务替换`)),
        );
        this.waitingQueue = this.waitingQueue.filter(waiter => waiter.config.name !== config.name);
      }

      this.waitingQueue.push({
        config,
        sameNameOnly,
        resolve: worker => resolve(worker as WorkerWrapper<T, Name>),
        reject,
      });

      this.drainWaiters();
    });
  }

  private drainWaiters() {
    let drained = true;

    while (drained) {
      drained = false;

      for (let index = 0; index < this.waitingQueue.length; index += 1) {
        const waiter = this.waitingQueue[index];
        const workerWrapper = waiter.sameNameOnly
          ? this.workerQueue.find(
              worker => worker.getName() === waiter.config.name && worker.isNormal(),
            )
          : this.workerQueue.find(worker => worker.isNormal());

        let nextWorker = workerWrapper;

        if (!nextWorker && this.workerQueue.length < this.maxWorkerNum) {
          nextWorker = this.createWorker(waiter.config);
        }

        if (!nextWorker) {
          continue;
        }

        if (!waiter.sameNameOnly && nextWorker.getName() !== waiter.config.name) {
          this.closeWorker(nextWorker, false);
          nextWorker = this.createWorker(waiter.config);
        }

        nextWorker.intoReserveState();
        this.waitingQueue.splice(index, 1);
        waiter.resolve(nextWorker);
        drained = true;
        break;
      }
    }
  }

  private rejectWaiters(error: Error, name?: Name) {
    const waitersToReject = name
      ? this.waitingQueue.filter(waiter => waiter.config.name === name)
      : [...this.waitingQueue];

    waitersToReject.forEach(waiter => waiter.reject(error));
    this.waitingQueue = name ? this.waitingQueue.filter(waiter => waiter.config.name !== name) : [];
  }

  // 删除worker
  private closeWorker<T extends Thread>(worker: WorkerWrapper<T, Name>, shouldDrain = true) {
    worker.closed();
    this.workerQueue = this.workerQueue.filter(workerWrapper => workerWrapper !== worker);
    if (shouldDrain) {
      this.drainWaiters();
    }
  }
}

const defaultWorkerPool = new WorkerPool<string>();
export default defaultWorkerPool;
