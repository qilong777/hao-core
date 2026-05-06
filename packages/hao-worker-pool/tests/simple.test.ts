import defaultWorkerPool from '@/WorkerPool';
import { WebpackWorker } from '@/common/worker.interfaces';
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface MockThread {
  run: (input: string) => Promise<string>;
}

vi.mock('comlink', () => ({
  wrap: vi.fn((worker: MockWorker) => worker.__thread),
  expose: vi.fn(),
}));

class MockWorker {
  public terminated = false;

  public __thread: MockThread;

  constructor() {
    this.__thread = {
      run: vi.fn(async (input: string) => `worker:${input}`),
    };
  }

  terminate() {
    this.terminated = true;
  }
}

function resetWorkerPoolState() {
  const workerPool = defaultWorkerPool as unknown as {
    workerQueue: Array<{ closed: () => void }>;
    waitingQueue: unknown[];
    maxWorkerNum: number;
    workerConfigMap: Record<string, unknown>;
  };

  workerPool.workerQueue.forEach(worker => worker.closed());
  workerPool.workerQueue = [];
  workerPool.waitingQueue = [];
  workerPool.maxWorkerNum = 8;
  workerPool.workerConfigMap = {};
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>(currentResolve => {
    resolve = currentResolve;
  });

  return { promise, resolve };
}

describe('WorkerPool', () => {
  beforeEach(() => {
    resetWorkerPoolState();
  });

  it('should execute registered worker and return run result', async () => {
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: MockWorker as unknown as typeof WebpackWorker,
    });

    const result = await defaultWorkerPool.execute('simple', 'hello');
    console.log(result);

    expect(result).toBe('worker:hello');
  });

  it('should reuse the same idle worker for sequential execution', async () => {
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: MockWorker as unknown as typeof WebpackWorker,
    });

    const firstOutput = await defaultWorkerPool.execute('simple', 'first');
    const secondOutput = await defaultWorkerPool.execute('simple', 'second');

    expect(firstOutput).toBe('worker:first');
    expect(secondOutput).toBe('worker:second');

    const workerPool = defaultWorkerPool as unknown as { workerQueue: unknown[] };
    expect(workerPool.workerQueue.length).toBe(1);
  });

  it('should throw when worker is not registered', async () => {
    await expect(defaultWorkerPool.execute('quadtree', 'x')).rejects.toThrow(
      `name为quadtree的thread没有注册`,
    );
  });

  it('should wake queued task when busy worker becomes idle', async () => {
    const firstTask = createDeferred<string>();
    const secondTask = createDeferred<string>();
    let runCount = 0;

    class BlockingWorker {
      public __thread = {
        run: vi.fn(() => {
          runCount += 1;

          return runCount === 1 ? firstTask.promise : secondTask.promise;
        }),
      };

      terminate() {}
    }

    defaultWorkerPool.setConfig({ maxWorkerNum: 1 });
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: BlockingWorker as unknown as typeof WebpackWorker,
    });

    const runningTask = defaultWorkerPool.execute('simple', 'first');
    const queuedTask = defaultWorkerPool.execute('simple', 'second');

    const workerPool = defaultWorkerPool as unknown as { waitingQueue: unknown[] };
    expect(workerPool.waitingQueue.length).toBe(1);

    firstTask.resolve('worker:first');
    await expect(runningTask).resolves.toBe('worker:first');

    secondTask.resolve('worker:second');
    await expect(queuedTask).resolves.toBe('worker:second');
    expect(workerPool.waitingQueue.length).toBe(0);
  });

  it('should dispose workers and reject queued tasks', async () => {
    const firstTask = createDeferred<string>();

    class DisposableWorker {
      public terminated = false;

      public __thread = {
        run: vi.fn(() => firstTask.promise),
      };

      terminate() {
        this.terminated = true;
      }
    }

    defaultWorkerPool.setConfig({ maxWorkerNum: 1 });
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: DisposableWorker as unknown as typeof WebpackWorker,
    });

    const runningTask = defaultWorkerPool.execute('simple', 'first');
    const queuedTask = defaultWorkerPool.execute('simple', 'second');

    defaultWorkerPool.dispose();

    await expect(queuedTask).rejects.toThrow('WorkerPool has been disposed.');

    const workerPool = defaultWorkerPool as unknown as {
      workerQueue: Array<{ terminated?: boolean }>;
      workerConfigMap: Record<string, unknown>;
      waitingQueue: unknown[];
    };

    expect(workerPool.workerQueue.length).toBe(0);
    expect(workerPool.waitingQueue.length).toBe(0);
    expect(workerPool.workerConfigMap).toEqual({});

    firstTask.resolve('worker:first');
    await expect(runningTask).resolves.toBe('worker:first');
  });

  it('should clear named workers and reject same-name queued tasks', async () => {
    const firstTask = createDeferred<string>();

    class ClearableWorker {
      public __thread = {
        run: vi.fn(() => firstTask.promise),
      };

      terminate() {}
    }

    defaultWorkerPool.setConfig({ maxWorkerNum: 1 });
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: ClearableWorker as unknown as typeof WebpackWorker,
    });

    const runningTask = defaultWorkerPool.execute('simple', 'first');
    const queuedTask = defaultWorkerPool.execute('simple', 'second');

    defaultWorkerPool.clear('simple');

    await expect(queuedTask).rejects.toThrow('name为simple的等待任务已被清理');

    firstTask.resolve('worker:first');
    await expect(runningTask).resolves.toBe('worker:first');
  });
});
