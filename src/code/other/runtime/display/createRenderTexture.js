function createRenderTexture(i, e) {
  let t = RenderTexture.create({ width: Math.max(1, Math.round(i)), height: Math.max(1, Math.round(e)) });
  applyNearestScaleMode(t);
  return t;
}
__name(createRenderTexture, "createRenderTexture");
