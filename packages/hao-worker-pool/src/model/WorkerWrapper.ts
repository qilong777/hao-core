import * as Comlink from 'comlink';
import { type Thread, type WebpackWorker } from '../common/worker.interfaces';

export enum WorkerState {
  // worker已关闭
  CLOSED = 0,
  // worker空闲
  NORMAL = 1,
  // worker被创建预定
  RESERVE = 2,
  // worker忙碌
  BUSY = 3,
  // worker待删除
  WAITCLOSE = 4,
}
let id = 1;

export default class WorkerWrapper<T extends Thread, Name extends string = string> {
  // wrapperId
  private readonly id: number;

  // worker
  private readonly worker: WebpackWorker;
  // comlink包装后的worker
  private readonly cworker: Comlink.Remote<T>;
  // 创建时间
  private readonly createTime: number;
  // worker状态
  private state: number;
  // worker名字
  private readonly name: Name;

  constructor(worker: WebpackWorker, name: Name) {
    this.id = id;
    id += 1;
    this.worker = worker;
    this.cworker = Comlink.wrap<T>(worker);
    this.createTime = Date.now();
    this.state = WorkerState.NORMAL;
    this.name = name;
  }

  public isNormal() {
    return this.state === WorkerState.NORMAL;
  }

  public isBusy() {
    return this.state === WorkerState.BUSY;
  }

  public getName() {
    return this.name;
  }

  public getCWorker() {
    return this.cworker;
  }

  public run<Args extends unknown[]>(...args: Args) {
    return this.cworker.run(...args);
  }

  public closed() {
    this.state = WorkerState.CLOSED;
    this.worker.terminate();
  }

  public intoBusyState() {
    this.state = WorkerState.BUSY;
  }

  public intoNormalState() {
    this.state = WorkerState.NORMAL;
  }

  public intoReserveState() {
    this.state = WorkerState.RESERVE;
  }

  public intoWaitCloseState() {
    this.state = WorkerState.WAITCLOSE;
  }
}
