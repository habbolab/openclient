var defaultShader;
var DefaultBatcher;
var DefaultBatcherExport;
var initDefaultBatcher = __esm(() => {
  "use strict";

  initExtensions();
  initBatcher();
  initBatchGeometry();
  initDefaultShader();
  defaultShader = null;
  DefaultBatcher = class DefaultBatcher extends PixiBatcher {
    static {
      __name(this, "_DefaultBatcher");
    }
    constructor(e) {
      super(e);
      this.geometry = new BatchGeometry();
      this.name = DefaultBatcher.extension.name;
      this.vertexSize = 6;
      defaultShader ?? (defaultShader = new DefaultShader(e.maxTextures));
      this.shader = defaultShader;
    }
    packAttributes(e, t, r, a, s) {
      let o = (s << 16) | (e.roundPixels & 65535);
      let d = e.transform;
      let c = d.a;
      let f = d.b;
      let l = d.c;
      let b = d.d;
      let _ = d.tx;
      let u = d.ty;
      let { positions: p, uvs: m } = e;
      let v = e.color;
      let w = e.attributeOffset;
      let I = w + e.attributeSize;
      for (let C = w; C < I; C++) {
        let W = C * 2;
        let T = p[W];
        let k = p[W + 1];
        t[a++] = c * T + l * k + _;
        t[a++] = b * k + f * T + u;
        t[a++] = m[W];
        t[a++] = m[W + 1];
        r[a++] = v;
        r[a++] = o;
      }
    }
    packQuadAttributes(e, t, r, a, s) {
      let o = e.texture;
      let d = e.transform;
      let c = d.a;
      let f = d.b;
      let l = d.c;
      let b = d.d;
      let _ = d.tx;
      let u = d.ty;
      let p = e.bounds;
      let m = p.maxX;
      let v = p.minX;
      let w = p.maxY;
      let I = p.minY;
      let C = o.uvs;
      let W = e.color;
      let T = (s << 16) | (e.roundPixels & 65535);
      t[a + 0] = c * v + l * I + _;
      t[a + 1] = b * I + f * v + u;
      t[a + 2] = C.x0;
      t[a + 3] = C.y0;
      r[a + 4] = W;
      r[a + 5] = T;
      t[a + 6] = c * m + l * I + _;
      t[a + 7] = b * I + f * m + u;
      t[a + 8] = C.x1;
      t[a + 9] = C.y1;
      r[a + 10] = W;
      r[a + 11] = T;
      t[a + 12] = c * m + l * w + _;
      t[a + 13] = b * w + f * m + u;
      t[a + 14] = C.x2;
      t[a + 15] = C.y2;
      r[a + 16] = W;
      r[a + 17] = T;
      t[a + 18] = c * v + l * w + _;
      t[a + 19] = b * w + f * v + u;
      t[a + 20] = C.x3;
      t[a + 21] = C.y3;
      r[a + 22] = W;
      r[a + 23] = T;
    }
    _updateMaxTextures(e) {
      if (this.shader.maxTextures !== e) {
        defaultShader = new DefaultShader(e);
        this.shader = defaultShader;
      }
    }
    destroy() {
      this.shader = null;
      super.destroy();
    }
  };
  DefaultBatcher.extension = { type: [ExtensionType.Batcher], name: "default" };
  DefaultBatcherExport = DefaultBatcher;
});
