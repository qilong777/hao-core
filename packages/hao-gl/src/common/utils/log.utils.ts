export class LogUtils {
  static warn(msg: string) {
    console.warn(`@hao/gl-[warn]: ${msg}`);
  }

  static log(msg: string) {
    console.log(`@hao/gl-[log]: ${msg}`);
  }

  static error(msg: string) {
    console.error(`@hao/gl-[error]: ${msg}`);
  }
}
