function getPo2TextureFromSource(i, e, t, r, autoGenerateMipmaps = false, scaleMode) {
  let o = tempBounds;
  o.minX = 0;
  o.minY = 0;
  o.maxX = (i.width / r) | 0;
  o.maxY = (i.height / r) | 0;
  let optimalTexture = TexturePool.getOptimalTexture({
    width: o.width,
    height: o.height,
    resolution: r,
    autoGenerateMipmaps,
    scaleMode,
  });
  optimalTexture.source.uploadMethodId = "image";
  optimalTexture.source.resource = i;
  optimalTexture.source.alphaMode = "premultiply-alpha-on-upload";
  optimalTexture.frame.width = e / r;
  optimalTexture.frame.height = t / r;
  optimalTexture.source.emit("update", optimalTexture.source);
  optimalTexture.updateUvs();
  return optimalTexture;
}
var tempBounds;
var initGetPo2TextureFromSource = __esm(() => {
  "use strict";

  initTexturePool();
  initBounds();
  tempBounds = new Bounds();
  __name(getPo2TextureFromSource, "getPo2TextureFromSource");
});
