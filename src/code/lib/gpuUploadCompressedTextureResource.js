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
  };
  for (let astcBlockSize of [
    "4x4",
    "5x4",
    "5x5",
    "6x5",
    "6x6",
    "8x5",
    "8x6",
    "8x8",
    "10x5",
    "10x6",
    "10x8",
    "10x10",
    "12x10",
    "12x12",
  ]) {
    let [blockWidth, blockHeight] = astcBlockSize.split("x").map(Number);
    let blockData = { blockBytes: 16, blockWidth, blockHeight };
    compressedBlockData[`astc-${astcBlockSize}-unorm`] = blockData;
    compressedBlockData[`astc-${astcBlockSize}-unorm-srgb`] = blockData;
  }
  defaultBlockData = { blockBytes: 4, blockWidth: 1, blockHeight: 1 };
  gpuUploadCompressedTextureResource = {
    type: "compressed",
    upload(source, texture, gpu, layer = 0) {
      let mipWidth = source.pixelWidth;
      let mipHeight = source.pixelHeight;
      let blockData = compressedBlockData[source.format] || defaultBlockData;
      for (let mipLevel = 0; mipLevel < source.resource.length; mipLevel++) {
        let mipData = source.resource[mipLevel];
        let bytesPerRow = Math.ceil(mipWidth / blockData.blockWidth) * blockData.blockBytes;
        gpu.device.queue.writeTexture(
          { texture, mipLevel, origin: { x: 0, y: 0, z: layer } },
          mipData,
          { offset: 0, bytesPerRow },
          {
            width: Math.ceil(mipWidth / blockData.blockWidth) * blockData.blockWidth,
            height: Math.ceil(mipHeight / blockData.blockHeight) * blockData.blockHeight,
            depthOrArrayLayers: 1,
          },
        );
        mipWidth = Math.max(mipWidth >> 1, 1);
        mipHeight = Math.max(mipHeight >> 1, 1);
      }
    },
  };
});
