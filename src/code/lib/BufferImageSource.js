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
      let depth = e.depth ?? e.arrayLayerCount ?? 1;
      let resource = e.resource || new Float32Array(e.width * e.height * depth * 4);
      let a = e.format;
      if (!a) {
        if (resource instanceof Float32Array) {
          a = "rgba32float";
        } else {
          if (resource instanceof Int32Array || resource instanceof Uint32Array) {
            a = "rgba32uint";
          } else {
            if (resource instanceof Int16Array || resource instanceof Uint16Array) {
              a = "rgba16uint";
            } else {
              resource instanceof Int8Array;
              a = "bgra8unorm";
            }
          }
        }
      }
      let s = isIntegerFormat(a) || depth > 1;
      super({ ...(s && { alphaMode: "no-premultiply-alpha" }), ...e, resource, format: a });
      this.uploadMethodId = "buffer";
      this._updateStart = 0;
      this._updateEnd = 1 / 0;
    }
    update(updateStart = 0, updateEnd = 1 / 0) {
      if ((updateStart > 0 || updateEnd < 1 / 0) && this.depthOrArrayLayers > 1)
        throw new Error("[BufferImageSource] a 3D texture or 2D array uploads whole: call update() with no range.");
      this._updateStart = updateStart;
      this._updateEnd = updateEnd;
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
