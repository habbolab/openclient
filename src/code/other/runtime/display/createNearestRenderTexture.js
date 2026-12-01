function createNearestRenderTexture(i, e) {
  let t = RenderTexture.create({ width: Math.max(1, Math.round(i)), height: Math.max(1, Math.round(e)) });
  forceNearestScaleMode(t);
  return t;
}
__name(createNearestRenderTexture, "createNearestRenderTexture");
