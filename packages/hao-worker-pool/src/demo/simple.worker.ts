import { Thread, WebpackWorker } from '@/common/worker.interfaces';
import * as Comlink from 'comlink';

export class SimpleThread extends Thread {
  run(name: string) {
    const data = this.demo();
    return `${name} ${data}`;
  }

  demo() {
    return 'hello';
  }
}

Comlink.expose(new SimpleThread('simple'));
export default WebpackWorker;
