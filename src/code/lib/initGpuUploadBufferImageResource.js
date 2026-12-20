var gpuImageTexelRangeRects;
var ___$e;
var initGpuUploadBufferImageResource = __esm(() => {
  "use strict";

  initRectangle();
  initGetTexelRangeRects();
  gpuImageTexelRangeRects = [new Rectangle(), new Rectangle(), new Rectangle()];
  ___$e = {
    type: "image",
    upload(i, texture, t, r = 0) {
      let resource = i.resource;
      let s = i.pixelWidth | 0;
      let o = i.pixelHeight | 0;
      let depthOrArrayLayers = i.depthOrArrayLayers;
      let c = resource.byteLength / (s * o * depthOrArrayLayers);
      if (depthOrArrayLayers > 1) {
        t.device.queue.writeTexture(
          { texture, origin: { x: 0, y: 0, z: r } },
          resource,
          { offset: 0, rowsPerImage: o, bytesPerRow: s * c },
          { width: s, height: o, depthOrArrayLayers },
        );
        return;
      }
      let texelRangeRects = getTexelRangeRects(i._updateStart, i._updateEnd, s, o, gpuImageTexelRangeRects);
      for (let i = 0; i < texelRangeRects; i++) {
        let b = gpuImageTexelRangeRects[i];
        t.device.queue.writeTexture(
          { texture, origin: { x: b.x, y: b.y, z: r } },
          resource,
          { offset: (b.y * s + b.x) * c, rowsPerImage: b.height, bytesPerRow: s * c },
          { width: b.width, height: b.height, depthOrArrayLayers: 1 },
        );
      }
    },
  };
});
