declare module 'jpeg-js' {
  export interface RawImageData<T = Uint8Array> {
    width: number;
    height: number;
    data: T;
  }
  export function decode(
    jpegData: Buffer | Uint8Array,
    opts?: { useTArray?: boolean; maxResolutionInMP?: number; maxMemoryUsageInMB?: number },
  ): RawImageData<Uint8Array>;
  export function encode(
    imgData: RawImageData<Uint8Array | Buffer>,
    quality?: number,
  ): RawImageData<Buffer>;
}
