var compressedBlockData;
var defaultBlockData;
var gpuUploadCompressedTextureResource;
var initGpuUploadCompressedTextureResource = __esm(() => {
  "use strict";

  compressedBlockData = {
    "bc1-rgba-unorm": { blockBytes: 8, blockWidth: 4, blockHeight: 4 },
    "bc2-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
    "bc3-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
    "bc7-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
    "etc1-rgb-unorm": { blockBytes: 8, blockWidth: 4, blockHeight: 4 },
    "etc2-rgba8unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
    "astc-4x4-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
  };
  defaultBlockData = { blockBytes: 4, blockWidth: 1, blockHeight: 1 };
  gpuUploadCompressedTextureResource = {
    type: "compressed",
    upload(i, texture, t, r = 0) {
      let a = i.pixelWidth;
      let s = i.pixelHeight;
      let o = compressedBlockData[i.format] || defaultBlockData;
      for (let d = 0; d < i.resource.length; d++) {
        let c = i.resource[d];
        let f = Math.ceil(a / o.blockWidth) * o.blockBytes;
        t.device.queue.writeTexture(
          { texture, mipLevel: d, origin: { x: 0, y: 0, z: r } },
          c,
          { offset: 0, bytesPerRow: f },
          {
            width: Math.ceil(a / o.blockWidth) * o.blockWidth,
            height: Math.ceil(s / o.blockHeight) * o.blockHeight,
            depthOrArrayLayers: 1,
          },
        );
        a = Math.max(a >> 1, 1);
        s = Math.max(s >> 1, 1);
      }
    },
  };
});
