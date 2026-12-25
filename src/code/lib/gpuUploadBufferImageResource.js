var gpuImageTexelRangeRects;
var gpuUploadBufferImageResource;
var initGpuUploadBufferImageResource = __esm(() => {
  "use strict";

  initRectangle();
  initGetTexelRangeRects();
  gpuImageTexelRangeRects = [new Rectangle(), new Rectangle(), new Rectangle()];
  gpuUploadBufferImageResource = {
    type: "image",
    upload(source, texture, gpu, originZ = 0) {
      let resource = source.resource;
      let width = source.pixelWidth | 0;
      let height = source.pixelHeight | 0;
      let depthOrArrayLayers = source.depthOrArrayLayers;
      let bytesPerPixel = resource.byteLength / (width * height * depthOrArrayLayers);
      if (depthOrArrayLayers > 1) {
        gpu.device.queue.writeTexture(
          { texture, origin: { x: 0, y: 0, z: originZ } },
          resource,
          { offset: 0, rowsPerImage: height, bytesPerRow: width * bytesPerPixel },
          { width, height, depthOrArrayLayers },
        );
        return;
      }
      let texelRangeRects = getTexelRangeRects(
        source._updateStart,
        source._updateEnd,
        width,
        height,
        gpuImageTexelRangeRects,
      );
      for (let i = 0; i < texelRangeRects; i++) {
        let rect = gpuImageTexelRangeRects[i];
        gpu.device.queue.writeTexture(
          { texture, origin: { x: rect.x, y: rect.y, z: originZ } },
          resource,
          {
            offset: (rect.y * width + rect.x) * bytesPerPixel,
            rowsPerImage: rect.height,
            bytesPerRow: width * bytesPerPixel,
          },
          { width: rect.width, height: rect.height, depthOrArrayLayers: 1 },
        );
      }
    },
  };
});
