function drawTextureWithMatrix(i, e, t, r = false) {
  let a = getApplicationRenderer();
  if (a == null) return false;
  let s = new Sprite(e);
  let o = new Matrix(t.a, t.b, t.c, t.d, t.tx, t.ty);
  s.setFromMatrix(o);
  try {
    a.render({ container: s, target: i, clear: r });
    return true;
  } finally {
    s.destroy();
  }
}
__name(drawTextureWithMatrix, "drawTextureWithMatrix");
function readTextureAlphaHitMask(i) {
  let e = getApplicationRenderer();
  if (e != null && "gpu" in e) {
    let r = extractAlphaHitMask(e, i);
    if (r != null) return r;
  }
  let t = textureToBitmapData(i);
  try {
    return t?.createAlphaHitMask() ?? null;
  } finally {
    t?.dispose();
  }
}
__name(readTextureAlphaHitMask, "readTextureAlphaHitMask");
function textureToBitmapData(i) {
  let e = getApplicationRenderer();
  let t = new Sprite(i);
  let r = e != null && "gpu" in e;
  let a = null;
  try {
    a = e ? extractRendererCanvas(e, { target: t, resolution: 1, antialias: false, clearColor: "#00000000" }) : null;
    if (r && a != null) {
      a = copyAndReleaseCanvas(a);
    }
    if (a != null) {
      let o = a.getContext("2d");
      if (isImageDataContext(o)) {
        let d = Math.max(1, Math.round(i.width));
        let c = Math.max(1, Math.round(i.height));
        let f = o.getImageData(0, 0, d, c);
        return BitmapData.fromRgbaBytes(d, c, f.data);
      }
    }
    let s = extractTexturePixels(i);
    return s == null
      ? null
      : BitmapData.fromRgbaBytes(Math.max(1, Math.round(s.width)), Math.max(1, Math.round(s.height)), s.pixels);
  } finally {
    if (r && a != null) {
      a.width = 0;
      a.height = 0;
    }
    t.destroy();
  }
}
__name(textureToBitmapData, "textureToBitmapData");
