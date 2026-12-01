var Clear;
var initClear = __esm(() => {
  "use strict";

  Clear = ((i) => {
    i[(i.NONE = 0)] = "NONE";
    i[(i.COLOR = 16384)] = "COLOR";
    i[(i.STENCIL = 1024)] = "STENCIL";
    i[(i.DEPTH = 256)] = "DEPTH";
    i[(i.COLOR_DEPTH = 16640)] = "COLOR_DEPTH";
    i[(i.COLOR_STENCIL = 17408)] = "COLOR_STENCIL";
    i[(i.DEPTH_STENCIL = 1280)] = "DEPTH_STENCIL";
    i[(i.ALL = 17664)] = "ALL";
    return i;
  })(Clear || {});
});
