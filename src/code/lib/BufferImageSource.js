var BufferImageSource;
var initBufferImageSource = __esm(() => {
  "use strict";

  initExtensions();
  initIsIntegerFormat();
  initTextureSource();
  BufferImageSource = class extends TextureSourceRef {
    static {
      __name(this, "BufferImageSource");
    }
    constructor(e) {
      let t = e.depth ?? e.arrayLayerCount ?? 1;
      let r = e.resource || new Float32Array(e.width * e.height * t * 4);
      let a = e.format;
      if (!a) {
        if (r instanceof Float32Array) {
          a = "rgba32float";
        } else {
          if (r instanceof Int32Array || r instanceof Uint32Array) {
            a = "rgba32uint";
          } else {
            if (r instanceof Int16Array || r instanceof Uint16Array) {
              a = "rgba16uint";
            } else {
              r instanceof Int8Array;
              a = "bgra8unorm";
            }
          }
        }
      }
      let s = isIntegerFormat(a) || t > 1;
      super({ ...(s && { alphaMode: "no-premultiply-alpha" }), ...e, resource: r, format: a });
      this.uploadMethodId = "buffer";
      this._updateStart = 0;
      this._updateEnd = 1 / 0;
    }
    update(e = 0, t = 1 / 0) {
      if ((e > 0 || t < 1 / 0) && this.depthOrArrayLayers > 1)
        throw new Error("[BufferImageSource] a 3D texture or 2D array uploads whole: call update() with no range.");
      this._updateStart = e;
      this._updateEnd = t;
      super.update();
      this._updateStart = 0;
      this._updateEnd = 1 / 0;
    }
    static test(e) {
      return (
        e instanceof Int8Array ||
        e instanceof Uint8Array ||
        e instanceof Uint8ClampedArray ||
        e instanceof Int16Array ||
        e instanceof Uint16Array ||
        e instanceof Int32Array ||
        e instanceof Uint32Array ||
        e instanceof Float32Array
      );
    }
  };
  BufferImageSource.extension = ExtensionType.TextureSource;
});
