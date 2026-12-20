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
      let transform = e.transform;
      let c = transform.a;
      let f = transform.b;
      let l = transform.c;
      let b = transform.d;
      let _ = transform.tx;
      let u = transform.ty;
      let { positions: p, uvs: m } = e;
      let color = e.color;
      let attributeOffset = e.attributeOffset;
      let I = attributeOffset + e.attributeSize;
      for (let i = attributeOffset; i < I; i++) {
        let W = i * 2;
        let T = p[W];
        let k = p[W + 1];
        t[a++] = c * T + l * k + _;
        t[a++] = b * k + f * T + u;
        t[a++] = m[W];
        t[a++] = m[W + 1];
        r[a++] = color;
        r[a++] = o;
      }
    }
    packQuadAttributes(e, t, r, a, s) {
      let texture = e.texture;
      let transform = e.transform;
      let c = transform.a;
      let f = transform.b;
      let l = transform.c;
      let b = transform.d;
      let _ = transform.tx;
      let u = transform.ty;
      let bounds = e.bounds;
      let maxX = bounds.maxX;
      let minX = bounds.minX;
      let maxY = bounds.maxY;
      let minY = bounds.minY;
      let uvs = texture.uvs;
      let color = e.color;
      let T = (s << 16) | (e.roundPixels & 65535);
      t[a + 0] = c * minX + l * minY + _;
      t[a + 1] = b * minY + f * minX + u;
      t[a + 2] = uvs.x0;
      t[a + 3] = uvs.y0;
      r[a + 4] = color;
      r[a + 5] = T;
      t[a + 6] = c * maxX + l * minY + _;
      t[a + 7] = b * minY + f * maxX + u;
      t[a + 8] = uvs.x1;
      t[a + 9] = uvs.y1;
      r[a + 10] = color;
      r[a + 11] = T;
      t[a + 12] = c * maxX + l * maxY + _;
      t[a + 13] = b * maxY + f * maxX + u;
      t[a + 14] = uvs.x2;
      t[a + 15] = uvs.y2;
      r[a + 16] = color;
      r[a + 17] = T;
      t[a + 18] = c * minX + l * maxY + _;
      t[a + 19] = b * maxY + f * minX + u;
      t[a + 20] = uvs.x3;
      t[a + 21] = uvs.y3;
      r[a + 22] = color;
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
