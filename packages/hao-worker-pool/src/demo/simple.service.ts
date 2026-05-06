import defaultWorkerPool from '@/WorkerPool';
import SimpleWorker, { SimpleThread } from './simple.worker';

export default class SimpleService {
  constructor() {
    defaultWorkerPool.inject({
      name: 'simple',
      Worker: SimpleWorker,
    });
  }

  async simple(name: string) {
    // 方式1,也可以不加<SimpleThread>
    return defaultWorkerPool.execute<SimpleThread, string>('simple', name);
  }
}
