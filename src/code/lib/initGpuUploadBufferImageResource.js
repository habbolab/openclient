var gpuImageTexelRangeRects;
var ___$e;
var initGpuUploadBufferImageResource = __esm(() => {
  "use strict";

  initRectangle();
  initGetTexelRangeRects();
  gpuImageTexelRangeRects = [new Rectangle(), new Rectangle(), new Rectangle()];
  ___$e = {
    type: "image",
    upload(i, e, t, r = 0) {
      let a = i.resource;
      let s = i.pixelWidth | 0;
      let o = i.pixelHeight | 0;
      let d = i.depthOrArrayLayers;
      let c = a.byteLength / (s * o * d);
      if (d > 1) {
        t.device.queue.writeTexture(
          { texture: e, origin: { x: 0, y: 0, z: r } },
          a,
          { offset: 0, rowsPerImage: o, bytesPerRow: s * c },
          { width: s, height: o, depthOrArrayLayers: d },
        );
        return;
      }
      let f = getTexelRangeRects(i._updateStart, i._updateEnd, s, o, gpuImageTexelRangeRects);
      for (let l = 0; l < f; l++) {
        let b = gpuImageTexelRangeRects[l];
        t.device.queue.writeTexture(
          { texture: e, origin: { x: b.x, y: b.y, z: r } },
          a,
          { offset: (b.y * s + b.x) * c, rowsPerImage: b.height, bytesPerRow: s * c },
          { width: b.width, height: b.height, depthOrArrayLayers: 1 },
        );
      }
    },
  };
});
