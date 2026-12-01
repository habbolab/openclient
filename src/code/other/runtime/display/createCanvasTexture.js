function createCanvasTexture(i) {
  return new Texture({ source: new CanvasSource({ resource: i, resolution: 1, autoGarbageCollect: true }) });
}
__name(createCanvasTexture, "createCanvasTexture");
