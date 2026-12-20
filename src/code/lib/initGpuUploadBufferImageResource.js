var gpuImageTexelRangeRects;
var ___$e;
var initGpuUploadBufferImageResource = __esm(() => {
  "use strict";

  initRectangle();
  initGetTexelRangeRects();
  gpuImageTexelRangeRects = [new Rectangle(), new Rectangle(), new Rectangle()];
  ___$e = {
    type: "image",
    upload(i, texture, gpu, originZ = 0) {
      let resource = i.resource;
      let width = i.pixelWidth | 0;
      let height = i.pixelHeight | 0;
      let depthOrArrayLayers = i.depthOrArrayLayers;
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
      let texelRangeRects = getTexelRangeRects(i._updateStart, i._updateEnd, width, height, gpuImageTexelRangeRects);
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
