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
      let t = DOMAdapter.get().createCanvas();
      let r = t.getContext("2d");
      let a = canvasUtils.getCanvasSource(e);
      if (!a) return t;
      let s = e.frame;
      let o = e.source._resolution ?? e.source.resolution ?? 1;
      let d = s.x * o;
      let c = s.y * o;
      let f = s.width * o;
      let l = s.height * o;
      t.width = Math.ceil(f);
      t.height = Math.ceil(l);
      r.drawImage(a, d, c, f, l, 0, 0, f, l);
      return t;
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
