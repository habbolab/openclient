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
    generateTexture(e) {
      if (e instanceof Container) {
        e = { target: e, frame: void 0, textureSourceOptions: {}, resolution: void 0 };
      }
      let resolution = e.resolution || this._renderer.resolution;
      let antialias = e.antialias || this._renderer.view.antialias;
      let target = e.target;
      let s = e.clearColor;
      if (s) {
        s = Array.isArray(s) && s.length === 4 ? s : ___a.shared.setValue(s).toArray();
      } else {
        s = noColor;
      }
      let o = e.frame?.copyTo(tempRect) || getLocalBounds(target, generateTextureTempBounds).rectangle;
      let d = e.defaultAnchor && { defaultAnchor: e.defaultAnchor };
      o.width = Math.max(o.width, 1 / resolution) | 0;
      o.height = Math.max(o.height, 1 / resolution) | 0;
      let c = RenderTexture.create({
        ...e.textureSourceOptions,
        width: o.width,
        height: o.height,
        resolution,
        antialias,
        textureOptions: d,
      });
      let f = Matrix.shared.translate(-o.x, -o.y);
      this._renderer.render({ container: target, transform: f, target: c, clearColor: s });
      c.source.updateMipmaps();
      return c;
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
