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
    constructor(renderer) {}
    init() {}
    initSource(source) {}
    generateCanvas(texture) {
      let canvas = DOMAdapter.get().createCanvas();
      let context = canvas.getContext("2d");
      let canvasSource = canvasUtils.getCanvasSource(texture);
      if (!canvasSource) return canvas;
      let frame = texture.frame;
      let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
      let sourceX = frame.x * resolution;
      let sourceY = frame.y * resolution;
      let sourceWidth = frame.width * resolution;
      let sourceHeight = frame.height * resolution;
      canvas.width = Math.ceil(sourceWidth);
      canvas.height = Math.ceil(sourceHeight);
      context.drawImage(canvasSource, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
      return canvas;
    }
    getPixels(texture) {
      let canvas = this.generateCanvas(texture);
      return {
        pixels: canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height)
          .data,
        width: canvas.width,
        height: canvas.height,
      };
    }
    destroy() {}
  };
  CanvasTextureSystem.extension = { type: [ExtensionType.CanvasSystem], name: "texture" };
});
