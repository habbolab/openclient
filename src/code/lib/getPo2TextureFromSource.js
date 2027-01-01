function getPo2TextureFromSource(source, width, height, resolution, autoGenerateMipmaps = false, scaleMode) {
  let bounds = tempBounds;
  bounds.minX = 0;
  bounds.minY = 0;
  bounds.maxX = source.width / resolution;
  bounds.maxY = source.height / resolution;
  let optimalTexture = TexturePool.getOptimalTexture({
    width: bounds.width,
    height: bounds.height,
    resolution,
    autoGenerateMipmaps,
    scaleMode,
  });
  optimalTexture.source.uploadMethodId = "image";
  optimalTexture.source.resource = source;
  optimalTexture.source.alphaMode = "premultiply-alpha-on-upload";
  optimalTexture.frame.width = width / resolution;
  optimalTexture.frame.height = height / resolution;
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
