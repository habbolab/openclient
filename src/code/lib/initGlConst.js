var GL_FORMATS;
var GL_TARGETS;
var GL_TYPES;
var initGlConst = __esm(() => {
  "use strict";

  GL_FORMATS = ((formats) => {
    formats[(formats.RGBA = 6408)] = "RGBA";
    formats[(formats.RGB = 6407)] = "RGB";
    formats[(formats.RG = 33319)] = "RG";
    formats[(formats.RED = 6403)] = "RED";
    formats[(formats.RGBA_INTEGER = 36249)] = "RGBA_INTEGER";
    formats[(formats.RGB_INTEGER = 36248)] = "RGB_INTEGER";
    formats[(formats.RG_INTEGER = 33320)] = "RG_INTEGER";
    formats[(formats.RED_INTEGER = 36244)] = "RED_INTEGER";
    formats[(formats.ALPHA = 6406)] = "ALPHA";
    formats[(formats.LUMINANCE = 6409)] = "LUMINANCE";
    formats[(formats.LUMINANCE_ALPHA = 6410)] = "LUMINANCE_ALPHA";
    formats[(formats.DEPTH_COMPONENT = 6402)] = "DEPTH_COMPONENT";
    formats[(formats.DEPTH_STENCIL = 34041)] = "DEPTH_STENCIL";
    return formats;
  })(GL_FORMATS || {});
  GL_TARGETS = ((targets) => {
    targets[(targets.TEXTURE_2D = 3553)] = "TEXTURE_2D";
    targets[(targets.TEXTURE_CUBE_MAP = 34067)] = "TEXTURE_CUBE_MAP";
    targets[(targets.TEXTURE_2D_ARRAY = 35866)] = "TEXTURE_2D_ARRAY";
    targets[(targets.TEXTURE_3D = 32879)] = "TEXTURE_3D";
    targets[(targets.TEXTURE_CUBE_MAP_POSITIVE_X = 34069)] = "TEXTURE_CUBE_MAP_POSITIVE_X";
    targets[(targets.TEXTURE_CUBE_MAP_NEGATIVE_X = 34070)] = "TEXTURE_CUBE_MAP_NEGATIVE_X";
    targets[(targets.TEXTURE_CUBE_MAP_POSITIVE_Y = 34071)] = "TEXTURE_CUBE_MAP_POSITIVE_Y";
    targets[(targets.TEXTURE_CUBE_MAP_NEGATIVE_Y = 34072)] = "TEXTURE_CUBE_MAP_NEGATIVE_Y";
    targets[(targets.TEXTURE_CUBE_MAP_POSITIVE_Z = 34073)] = "TEXTURE_CUBE_MAP_POSITIVE_Z";
    targets[(targets.TEXTURE_CUBE_MAP_NEGATIVE_Z = 34074)] = "TEXTURE_CUBE_MAP_NEGATIVE_Z";
    return targets;
  })(GL_TARGETS || {});
  GL_TYPES = ((types) => {
    types[(types.UNSIGNED_BYTE = 5121)] = "UNSIGNED_BYTE";
    types[(types.UNSIGNED_SHORT = 5123)] = "UNSIGNED_SHORT";
    types[(types.UNSIGNED_SHORT_5_6_5 = 33635)] = "UNSIGNED_SHORT_5_6_5";
    types[(types.UNSIGNED_SHORT_4_4_4_4 = 32819)] = "UNSIGNED_SHORT_4_4_4_4";
    types[(types.UNSIGNED_SHORT_5_5_5_1 = 32820)] = "UNSIGNED_SHORT_5_5_5_1";
    types[(types.UNSIGNED_INT = 5125)] = "UNSIGNED_INT";
    types[(types.UNSIGNED_INT_10F_11F_11F_REV = 35899)] = "UNSIGNED_INT_10F_11F_11F_REV";
    types[(types.UNSIGNED_INT_2_10_10_10_REV = 33640)] = "UNSIGNED_INT_2_10_10_10_REV";
    types[(types.UNSIGNED_INT_24_8 = 34042)] = "UNSIGNED_INT_24_8";
    types[(types.UNSIGNED_INT_5_9_9_9_REV = 35902)] = "UNSIGNED_INT_5_9_9_9_REV";
    types[(types.BYTE = 5120)] = "BYTE";
    types[(types.SHORT = 5122)] = "SHORT";
    types[(types.INT = 5124)] = "INT";
    types[(types.FLOAT = 5126)] = "FLOAT";
    types[(types.FLOAT_32_UNSIGNED_INT_24_8_REV = 36269)] = "FLOAT_32_UNSIGNED_INT_24_8_REV";
    types[(types.HALF_FLOAT = 36193)] = "HALF_FLOAT";
    return types;
  })(GL_TYPES || {});
});
