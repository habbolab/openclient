var tempRect;
var generateTextureTempBounds;
var noColor;
var GenerateTextureSystem;
var initGenerateTextureSystem = __esm(() => {
  "use strict";

  initColor();
  initExtensions();
  initMatrix();
  initRectangle();
  initBounds();
  initGetLocalBounds();
  initContainer();
  initRenderTexture();
  tempRect = new Rectangle();
  generateTextureTempBounds = new Bounds();
  noColor = [0, 0, 0, 0];
  GenerateTextureSystem = class {
    static {
      __name(this, "GenerateTextureSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    generateTexture(options) {
      if (options instanceof Container) {
        options = { target: options, frame: void 0, textureSourceOptions: {}, resolution: void 0 };
      }
      let resolution = options.resolution || this._renderer.resolution;
      let antialias = options.antialias || this._renderer.view.antialias;
      let target = options.target;
      let clearColor = options.clearColor;
      if (clearColor) {
        clearColor =
          Array.isArray(clearColor) && clearColor.length === 4
            ? clearColor
            : ColorClass.shared.setValue(clearColor).toArray();
      } else {
        clearColor = noColor;
      }
      let frame = options.frame?.copyTo(tempRect) || getLocalBounds(target, generateTextureTempBounds).rectangle;
      let textureOptions = options.defaultAnchor && { defaultAnchor: options.defaultAnchor };
      frame.width = Math.max(frame.width, 1 / resolution) | 0;
      frame.height = Math.max(frame.height, 1 / resolution) | 0;
      let renderTexture = RenderTexture.create({
        ...options.textureSourceOptions,
        width: frame.width,
        height: frame.height,
        resolution,
        antialias,
        textureOptions,
      });
      let transform = Matrix.shared.translate(-frame.x, -frame.y);
      this._renderer.render({ container: target, transform, target: renderTexture, clearColor });
      renderTexture.source.updateMipmaps();
      return renderTexture;
    }
    destroy() {
      this._renderer = null;
    }
  };
  GenerateTextureSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "textureGenerator",
  };
});
