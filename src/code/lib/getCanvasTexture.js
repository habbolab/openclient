function getCanvasTexture(i, e) {
  if (!canvasTextureCache.has(i)) {
    let texture = new Texture({ source: new CanvasSource({ resource: i, ...e }) });
    let r = __name(() => {
      if (canvasTextureCache.get(i) === texture) {
        canvasTextureCache.delete(i);
      }
    }, "onDestroy");
    texture.once("destroy", r);
    texture.source.once("destroy", r);
    canvasTextureCache.set(i, texture);
  }
  return canvasTextureCache.get(i);
}
var canvasTextureCache;
var initGetCanvasTexture = __esm(() => {
  "use strict";

  initGlobalResourceRegistry();
  initCanvasSource();
  initTexture();
  canvasTextureCache = new Map();
  GlobalResourceRegistry.register(canvasTextureCache);
  __name(getCanvasTexture, "getCanvasTexture");
});
