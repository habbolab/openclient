var gpuImageTexelRangeRects;
var gpuUploadBufferImageResource;
var initGpuUploadBufferImageResource = __esm(() => {
  "use strict";

  initGetTexelRangeRects();
  gpuImageTexelRangeRects = Array.from({ length: 5 }, () => ({
    x: 0,
    y: 0,
    z: 0,
    width: 0,
    height: 0,
    depthOrArrayLayers: 0,
  }));
  gpuUploadBufferImageResource = {
    type: "image",
    upload(source, texture, gpu, originZ = 0) {
      let resource = source.resource;
      let width = source.pixelWidth | 0;
      let height = source.pixelHeight | 0;
      let depthOrArrayLayers = source.depthOrArrayLayers;
      let bytesPerPixel = resource.byteLength / (width * height * depthOrArrayLayers);
      let texelRangeRects = getTexelRangeRects(
        source._updateStart,
        source._updateEnd,
        width,
        height,
        depthOrArrayLayers,
        gpuImageTexelRangeRects,
      );
      for (let i = 0; i < texelRangeRects; i++) {
        let rect = gpuImageTexelRangeRects[i];
        gpu.device.queue.writeTexture(
          { texture, origin: { x: rect.x, y: rect.y, z: rect.z + originZ } },
          resource,
          {
            offset: ((rect.z * height + rect.y) * width + rect.x) * bytesPerPixel,
            rowsPerImage: height,
            bytesPerRow: width * bytesPerPixel,
          },
          { width: rect.width, height: rect.height, depthOrArrayLayers: rect.depthOrArrayLayers },
        );
      }
    },
  };
});
