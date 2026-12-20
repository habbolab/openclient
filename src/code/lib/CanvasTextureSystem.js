var CanvasTextureSystem;
var initCanvasTextureSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initCanvasUtils();
  CanvasTextureSystem = class {
    static {
      __name(this, "CanvasTextureSystem");
    }
    constructor(e) {}
    init() {}
    initSource(e) {}
    generateCanvas(e) {
      let canvas = DOMAdapter.get().createCanvas();
      let context = canvas.getContext("2d");
      let canvasSource = canvasUtils.getCanvasSource(e);
      if (!canvasSource) return canvas;
      let frame = e.frame;
      let resolution = e.source._resolution ?? e.source.resolution ?? 1;
      let d = frame.x * resolution;
      let c = frame.y * resolution;
      let f = frame.width * resolution;
      let l = frame.height * resolution;
      canvas.width = Math.ceil(f);
      canvas.height = Math.ceil(l);
      context.drawImage(canvasSource, d, c, f, l, 0, 0, f, l);
      return canvas;
    }
    getPixels(e) {
      let t = this.generateCanvas(e);
      return {
        pixels: t.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, t.width, t.height).data,
        width: t.width,
        height: t.height,
      };
    }
    destroy() {}
  };
  CanvasTextureSystem.extension = { type: [ExtensionType.CanvasSystem], name: "texture" };
});
