function createCanvasTexture(resource) {
  return new Texture({ source: new CanvasSource({ resource, resolution: 1, autoGarbageCollect: true }) });
}
__name(createCanvasTexture, "createCanvasTexture");
