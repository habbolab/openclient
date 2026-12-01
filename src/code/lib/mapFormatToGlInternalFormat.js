function mapFormatToGlInternalFormat(i, e) {
  let t = {};
  let r = i.RGBA;
  if (i instanceof DOMAdapter.get().getWebGLRenderingContext()) {
    if (e.srgb) {
      t = { "rgba8unorm-srgb": e.srgb.SRGB8_ALPHA8_EXT, "bgra8unorm-srgb": e.srgb.SRGB8_ALPHA8_EXT };
    }
  } else {
    t = { "rgba8unorm-srgb": i.SRGB8_ALPHA8, "bgra8unorm-srgb": i.SRGB8_ALPHA8 };
    r = i.RGBA8;
  }
  return {
    r8unorm: i.R8,
    r8snorm: i.R8_SNORM,
    r8uint: i.R8UI,
    r8sint: i.R8I,
    r16uint: i.R16UI,
    r16sint: i.R16I,
    r16float: i.R16F,
    rg8unorm: i.RG8,
    rg8snorm: i.RG8_SNORM,
    rg8uint: i.RG8UI,
    rg8sint: i.RG8I,
    r32uint: i.R32UI,
    r32sint: i.R32I,
    r32float: i.R32F,
    rg16uint: i.RG16UI,
    rg16sint: i.RG16I,
    rg16float: i.RG16F,
    rgba8unorm: i.RGBA,
    ...t,
    rgba8snorm: i.RGBA8_SNORM,
    rgba8uint: i.RGBA8UI,
    rgba8sint: i.RGBA8I,
    bgra8unorm: r,
    rgb9e5ufloat: i.RGB9_E5,
    rgb10a2unorm: i.RGB10_A2,
    rg11b10ufloat: i.R11F_G11F_B10F,
    rg32uint: i.RG32UI,
    rg32sint: i.RG32I,
    rg32float: i.RG32F,
    rgba16uint: i.RGBA16UI,
    rgba16sint: i.RGBA16I,
    rgba16float: i.RGBA16F,
    rgba32uint: i.RGBA32UI,
    rgba32sint: i.RGBA32I,
    rgba32float: i.RGBA32F,
    stencil8: i.STENCIL_INDEX8,
    depth16unorm: i.DEPTH_COMPONENT16,
    depth24plus: i.DEPTH_COMPONENT24,
    "depth24plus-stencil8": i.DEPTH24_STENCIL8,
    depth32float: i.DEPTH_COMPONENT32F,
    "depth32float-stencil8": i.DEPTH32F_STENCIL8,
    ...(e.s3tc
      ? {
          "bc1-rgba-unorm": e.s3tc.COMPRESSED_RGBA_S3TC_DXT1_EXT,
          "bc2-rgba-unorm": e.s3tc.COMPRESSED_RGBA_S3TC_DXT3_EXT,
          "bc3-rgba-unorm": e.s3tc.COMPRESSED_RGBA_S3TC_DXT5_EXT,
        }
      : {}),
    ...(e.s3tc_sRGB
      ? {
          "bc1-rgba-unorm-srgb": e.s3tc_sRGB.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT,
          "bc2-rgba-unorm-srgb": e.s3tc_sRGB.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT,
          "bc3-rgba-unorm-srgb": e.s3tc_sRGB.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT,
        }
      : {}),
    ...(e.rgtc
      ? {
          "bc4-r-unorm": e.rgtc.COMPRESSED_RED_RGTC1_EXT,
          "bc4-r-snorm": e.rgtc.COMPRESSED_SIGNED_RED_RGTC1_EXT,
          "bc5-rg-unorm": e.rgtc.COMPRESSED_RED_GREEN_RGTC2_EXT,
          "bc5-rg-snorm": e.rgtc.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT,
        }
      : {}),
    ...(e.bptc
      ? {
          "bc6h-rgb-float": e.bptc.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT,
          "bc6h-rgb-ufloat": e.bptc.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT,
          "bc7-rgba-unorm": e.bptc.COMPRESSED_RGBA_BPTC_UNORM_EXT,
          "bc7-rgba-unorm-srgb": e.bptc.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT,
        }
      : {}),
    ...(e.etc
      ? {
          "etc2-rgb8unorm": e.etc.COMPRESSED_RGB8_ETC2,
          "etc2-rgb8unorm-srgb": e.etc.COMPRESSED_SRGB8_ETC2,
          "etc2-rgb8a1unorm": e.etc.COMPRESSED_RGB8_PUNCHTHROUGH_ALPHA1_ETC2,
          "etc2-rgb8a1unorm-srgb": e.etc.COMPRESSED_SRGB8_PUNCHTHROUGH_ALPHA1_ETC2,
          "etc2-rgba8unorm": e.etc.COMPRESSED_RGBA8_ETC2_EAC,
          "etc2-rgba8unorm-srgb": e.etc.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC,
          "eac-r11unorm": e.etc.COMPRESSED_R11_EAC,
          "eac-rg11unorm": e.etc.COMPRESSED_SIGNED_RG11_EAC,
        }
      : {}),
    ...(e.astc
      ? {
          "astc-4x4-unorm": e.astc.COMPRESSED_RGBA_ASTC_4x4_KHR,
          "astc-4x4-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR,
          "astc-5x4-unorm": e.astc.COMPRESSED_RGBA_ASTC_5x4_KHR,
          "astc-5x4-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR,
          "astc-5x5-unorm": e.astc.COMPRESSED_RGBA_ASTC_5x5_KHR,
          "astc-5x5-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR,
          "astc-6x5-unorm": e.astc.COMPRESSED_RGBA_ASTC_6x5_KHR,
          "astc-6x5-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR,
          "astc-6x6-unorm": e.astc.COMPRESSED_RGBA_ASTC_6x6_KHR,
          "astc-6x6-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR,
          "astc-8x5-unorm": e.astc.COMPRESSED_RGBA_ASTC_8x5_KHR,
          "astc-8x5-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR,
          "astc-8x6-unorm": e.astc.COMPRESSED_RGBA_ASTC_8x6_KHR,
          "astc-8x6-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR,
          "astc-8x8-unorm": e.astc.COMPRESSED_RGBA_ASTC_8x8_KHR,
          "astc-8x8-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR,
          "astc-10x5-unorm": e.astc.COMPRESSED_RGBA_ASTC_10x5_KHR,
          "astc-10x5-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR,
          "astc-10x6-unorm": e.astc.COMPRESSED_RGBA_ASTC_10x6_KHR,
          "astc-10x6-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR,
          "astc-10x8-unorm": e.astc.COMPRESSED_RGBA_ASTC_10x8_KHR,
          "astc-10x8-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR,
          "astc-10x10-unorm": e.astc.COMPRESSED_RGBA_ASTC_10x10_KHR,
          "astc-10x10-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR,
          "astc-12x10-unorm": e.astc.COMPRESSED_RGBA_ASTC_12x10_KHR,
          "astc-12x10-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR,
          "astc-12x12-unorm": e.astc.COMPRESSED_RGBA_ASTC_12x12_KHR,
          "astc-12x12-unorm-srgb": e.astc.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR,
        }
      : {}),
  };
}
var initMapFormatToGlInternalFormat = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(mapFormatToGlInternalFormat, "mapFormatToGlInternalFormat");
});
