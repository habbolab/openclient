function generateTextureMatrix(i, e, t, r) {
  let a = e.matrix ? i.copyFrom(e.matrix).invert() : i.identity();
  if (e.textureSpace === "local") {
    let o = t.getBounds(__p_r);
    if (e.width) {
      o.pad(e.width);
    }
    let { x: d, y: c } = o;
    let f = 1 / o.width;
    let l = 1 / o.height;
    let b = -d * f;
    let _ = -c * l;
    let u = a.a;
    let p = a.b;
    let m = a.c;
    let v = a.d;
    a.a *= f;
    a.b *= f;
    a.c *= l;
    a.d *= l;
    a.tx = b * u + _ * m + a.tx;
    a.ty = b * p + _ * v + a.ty;
  } else if (e.texture.rotate) {
    let { uvs: o, orig: d } = e.texture;
    a.scale(1 / d.width, 1 / d.height);
    a.prepend(__m_r.set(o.x1 - o.x0, o.y1 - o.y0, o.x3 - o.x0, o.y3 - o.y0, o.x0, o.y0));
  } else {
    a.translate(e.texture.frame.x, e.texture.frame.y);
    a.scale(1 / e.texture.source.width, 1 / e.texture.source.height);
  }
  let s = e.texture.source.style;
  if (!(e.fill instanceof PixiFillGradient) && s.addressMode === "clamp-to-edge") {
    s.addressMode = "repeat";
    s.update();
  }
  if (r) {
    a.append(__h_r.copyFrom(r).invert());
  }
  return a;
}
var __h_r;
var __p_r;
var __m_r;
var initGenerateTextureMatrix = __esm(() => {
  "use strict";

  initMatrix();
  initRectangle();
  initFillGradient();
  __h_r = new Matrix();
  __p_r = new Rectangle();
  __m_r = new Matrix();
  __name(generateTextureMatrix, "generateTextureMatrix");
});
