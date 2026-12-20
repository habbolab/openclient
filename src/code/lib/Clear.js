var Clear;
var initClear = __esm(() => {
  "use strict";

  Clear = ((enumObject) => {
    enumObject[(enumObject.NONE = 0)] = "NONE";
    enumObject[(enumObject.COLOR = 16384)] = "COLOR";
    enumObject[(enumObject.STENCIL = 1024)] = "STENCIL";
    enumObject[(enumObject.DEPTH = 256)] = "DEPTH";
    enumObject[(enumObject.COLOR_DEPTH = 16640)] = "COLOR_DEPTH";
    enumObject[(enumObject.COLOR_STENCIL = 17408)] = "COLOR_STENCIL";
    enumObject[(enumObject.DEPTH_STENCIL = 1280)] = "DEPTH_STENCIL";
    enumObject[(enumObject.ALL = 17664)] = "ALL";
    return enumObject;
  })(Clear || {});
});
