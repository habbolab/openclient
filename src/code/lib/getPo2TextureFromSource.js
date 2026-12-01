function getPo2TextureFromSource(i, e, t, r, a = false, s) {
  let o = tempBounds;
  o.minX = 0;
  o.minY = 0;
  o.maxX = (i.width / r) | 0;
  o.maxY = (i.height / r) | 0;
  let d = TexturePool.getOptimalTexture({
    width: o.width,
    height: o.height,
    resolution: r,
    autoGenerateMipmaps: a,
    scaleMode: s,
  });
  d.source.uploadMethodId = "image";
  d.source.resource = i;
  d.source.alphaMode = "premultiply-alpha-on-upload";
  d.frame.width = e / r;
  d.frame.height = t / r;
  d.source.emit("update", d.source);
  d.updateUvs();
  return d;
}
var tempBounds;
var initGetPo2TextureFromSource = __esm(() => {
  "use strict";

  initTexturePool();
  initBounds();
  tempBounds = new Bounds();
  __name(getPo2TextureFromSource, "getPo2TextureFromSource");
});
