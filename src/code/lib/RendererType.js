var RendererType;
var initRendererType = __esm(() => {
  "use strict";

  RendererType = ((i) => {
    i[(i.WEBGL = 1)] = "WEBGL";
    i[(i.WEBGPU = 2)] = "WEBGPU";
    i[(i.CANVAS = 4)] = "CANVAS";
    i[(i.BOTH = 3)] = "BOTH";
    return i;
  })(RendererType || {});
});
