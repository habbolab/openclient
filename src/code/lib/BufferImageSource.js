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
    constructor(options) {
      let depth = options.depth ?? options.arrayLayerCount ?? 1;
      let resource = options.resource || new Float32Array(options.width * options.height * depth * 4);
      let format = options.format;
      if (!format) {
        if (resource instanceof Float32Array) {
          format = "rgba32float";
        } else {
          if (resource instanceof Int32Array || resource instanceof Uint32Array) {
            format = "rgba32uint";
          } else {
            if (resource instanceof Int16Array || resource instanceof Uint16Array) {
              format = "rgba16uint";
            } else {
              resource instanceof Int8Array;
              format = "bgra8unorm";
            }
          }
        }
      }
      let noPremultiply = isIntegerFormat(format) || depth > 1;
      super({ ...(noPremultiply && { alphaMode: "no-premultiply-alpha" }), ...options, resource, format });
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
    static test(resource) {
      return (
        resource instanceof Int8Array ||
        resource instanceof Uint8Array ||
        resource instanceof Uint8ClampedArray ||
        resource instanceof Int16Array ||
        resource instanceof Uint16Array ||
        resource instanceof Int32Array ||
        resource instanceof Uint32Array ||
        resource instanceof Float32Array
      );
    }
  };
  BufferImageSource.extension = ExtensionType.TextureSource;
});
