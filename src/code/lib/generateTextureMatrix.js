function generateTextureMatrix(i, e, t, r) {
  let a = e.matrix ? i.copyFrom(e.matrix).invert() : i.identity();
  if (e.textureSpace === "local") {
    let bounds = t.getBounds(__p_r);
    if (e.width) {
      bounds.pad(e.width);
    }
    let { x: d, y: c } = bounds;
    let f = 1 / bounds.width;
    let l = 1 / bounds.height;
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
    let { uvs: texture, orig: texture2 } = e.texture;
    a.scale(1 / texture2.width, 1 / texture2.height);
    a.prepend(
      __m_r.set(
        texture.x1 - texture.x0,
        texture.y1 - texture.y0,
        texture.x3 - texture.x0,
        texture.y3 - texture.y0,
        texture.x0,
        texture.y0,
      ),
    );
  } else {
    a.translate(e.texture.frame.x, e.texture.frame.y);
    a.scale(1 / e.texture.source.width, 1 / e.texture.source.height);
  }
  let style = e.texture.source.style;
  if (!(e.fill instanceof PixiFillGradient) && style.addressMode === "clamp-to-edge") {
    style.addressMode = "repeat";
    style.update();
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
