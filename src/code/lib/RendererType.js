var RendererType;
var initRendererType = __esm(() => {
  "use strict";

  RendererType = ((rendererType) => {
    rendererType[(rendererType.WEBGL = 1)] = "WEBGL";
    rendererType[(rendererType.WEBGPU = 2)] = "WEBGPU";
    rendererType[(rendererType.CANVAS = 4)] = "CANVAS";
    rendererType[(rendererType.BOTH = 3)] = "BOTH";
    return rendererType;
  })(RendererType || {});
});
