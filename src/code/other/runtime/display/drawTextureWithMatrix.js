function drawTextureWithMatrix(target, e, t, clear = false) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  let sprite = new Sprite(e);
  let matrix = new Matrix(t.a, t.b, t.c, t.d, t.tx, t.ty);
  sprite.setFromMatrix(matrix);
  try {
    applicationRenderer.render({ container: sprite, target, clear });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(drawTextureWithMatrix, "drawTextureWithMatrix");
function readTextureAlphaHitMask(i) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer != null && "gpu" in applicationRenderer) {
    let r = extractAlphaHitMask(applicationRenderer, i);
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
  let applicationRenderer = getApplicationRenderer();
  let sprite = new Sprite(i);
  let r = applicationRenderer != null && "gpu" in applicationRenderer;
  let a = null;
  try {
    a = applicationRenderer
      ? extractRendererCanvas(applicationRenderer, {
          target: sprite,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        })
      : null;
    if (r && a != null) {
      a = copyAndReleaseCanvas(a);
    }
    if (a != null) {
      let context = a.getContext("2d");
      if (isImageDataContext(context)) {
        let d = Math.max(1, Math.round(i.width));
        let c = Math.max(1, Math.round(i.height));
        let imageData = context.getImageData(0, 0, d, c);
        return BitmapData.fromRgbaBytes(d, c, imageData.data);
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
    sprite.destroy();
  }
}
__name(textureToBitmapData, "textureToBitmapData");
