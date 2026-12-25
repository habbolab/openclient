var compressedTextureFormats;
var glUploadCompressedTextureResource;
var initGlUploadCompressedTextureResource = __esm(() => {
  "use strict";

  compressedTextureFormats = {
    "bc1-rgba-unorm": true,
    "bc1-rgba-unorm-srgb": true,
    "bc2-rgba-unorm": true,
    "bc2-rgba-unorm-srgb": true,
    "bc3-rgba-unorm": true,
    "bc3-rgba-unorm-srgb": true,
    "bc4-r-unorm": true,
    "bc4-r-snorm": true,
    "bc5-rg-unorm": true,
    "bc5-rg-snorm": true,
    "bc6h-rgb-ufloat": true,
    "bc6h-rgb-float": true,
    "bc7-rgba-unorm": true,
    "bc7-rgba-unorm-srgb": true,
    "etc2-rgb8unorm": true,
    "etc2-rgb8unorm-srgb": true,
    "etc2-rgb8a1unorm": true,
    "etc2-rgb8a1unorm-srgb": true,
    "etc2-rgba8unorm": true,
    "etc2-rgba8unorm-srgb": true,
    "eac-r11unorm": true,
    "eac-r11snorm": true,
    "eac-rg11unorm": true,
    "eac-rg11snorm": true,
    "astc-4x4-unorm": true,
    "astc-4x4-unorm-srgb": true,
    "astc-5x4-unorm": true,
    "astc-5x4-unorm-srgb": true,
    "astc-5x5-unorm": true,
    "astc-5x5-unorm-srgb": true,
    "astc-6x5-unorm": true,
    "astc-6x5-unorm-srgb": true,
    "astc-6x6-unorm": true,
    "astc-6x6-unorm-srgb": true,
    "astc-8x5-unorm": true,
    "astc-8x5-unorm-srgb": true,
    "astc-8x6-unorm": true,
    "astc-8x6-unorm-srgb": true,
    "astc-8x8-unorm": true,
    "astc-8x8-unorm-srgb": true,
    "astc-10x5-unorm": true,
    "astc-10x5-unorm-srgb": true,
    "astc-10x6-unorm": true,
    "astc-10x6-unorm-srgb": true,
    "astc-10x8-unorm": true,
    "astc-10x8-unorm-srgb": true,
    "astc-10x10-unorm": true,
    "astc-10x10-unorm-srgb": true,
    "astc-12x10-unorm": true,
    "astc-12x10-unorm-srgb": true,
    "astc-12x12-unorm": true,
    "astc-12x12-unorm-srgb": true,
  };
  glUploadCompressedTextureResource = {
    id: "compressed",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation) {
      let target = targetOverride ?? glTexture.target;
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      let mipWidth = source.pixelWidth;
      let mipHeight = source.pixelHeight;
      let isCompressed = !!compressedTextureFormats[source.format];
      for (let mipLevel = 0; mipLevel < source.resource.length; mipLevel++) {
        let mipData = source.resource[mipLevel];
        if (isCompressed) {
          gl.compressedTexImage2D(target, mipLevel, glTexture.internalFormat, mipWidth, mipHeight, 0, mipData);
        } else {
          gl.texImage2D(
            target,
            mipLevel,
            glTexture.internalFormat,
            mipWidth,
            mipHeight,
            0,
            glTexture.format,
            glTexture.type,
            mipData,
          );
        }
        mipWidth = Math.max(mipWidth >> 1, 1);
        mipHeight = Math.max(mipHeight >> 1, 1);
      }
    },
  };
});
