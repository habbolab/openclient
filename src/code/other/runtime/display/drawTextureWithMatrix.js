function drawTextureWithMatrix(target, texture, transform, clear = false) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  let sprite = new Sprite(texture);
  let matrix = new Matrix(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
  sprite.setFromMatrix(matrix);
  try {
    applicationRenderer.render({ container: sprite, target, clear });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(drawTextureWithMatrix, "drawTextureWithMatrix");
function readTextureAlphaHitMask(texture) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer != null && "gpu" in applicationRenderer) {
    let hitMask = extractAlphaHitMask(applicationRenderer, texture);
    if (hitMask != null) return hitMask;
  }
  let bitmapData = textureToBitmapData(texture);
  try {
    return bitmapData?.createAlphaHitMask() ?? null;
  } finally {
    bitmapData?.dispose();
  }
}
__name(readTextureAlphaHitMask, "readTextureAlphaHitMask");
function textureToBitmapData(texture) {
  let applicationRenderer = getApplicationRenderer();
  let sprite = new Sprite(texture);
  let isGpuRenderer = applicationRenderer != null && "gpu" in applicationRenderer;
  let canvas = null;
  try {
    canvas = applicationRenderer
      ? extractRendererCanvas(applicationRenderer, {
          target: sprite,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        })
      : null;
    if (isGpuRenderer && canvas != null) {
      canvas = copyAndReleaseCanvas(canvas);
    }
    if (canvas != null) {
      let context = canvas.getContext("2d");
      if (isImageDataContext(context)) {
        let width = Math.max(1, Math.round(texture.width));
        let height = Math.max(1, Math.round(texture.height));
        let imageData = context.getImageData(0, 0, width, height);
        return BitmapData.fromRgbaBytes(width, height, imageData.data);
      }
    }
    let texturePixels = extractTexturePixels(texture);
    return texturePixels == null
      ? null
      : BitmapData.fromRgbaBytes(
          Math.max(1, Math.round(texturePixels.width)),
          Math.max(1, Math.round(texturePixels.height)),
          texturePixels.pixels,
        );
  } finally {
    if (isGpuRenderer && canvas != null) {
      canvas.width = 0;
      canvas.height = 0;
    }
    sprite.destroy();
  }
}
__name(textureToBitmapData, "textureToBitmapData");
