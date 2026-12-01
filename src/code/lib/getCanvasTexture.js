function getCanvasTexture(i, e) {
  if (!canvasTextureCache.has(i)) {
    let t = new Texture({ source: new CanvasSource({ resource: i, ...e }) });
    let r = __name(() => {
      if (canvasTextureCache.get(i) === t) {
        canvasTextureCache.delete(i);
      }
    }, "onDestroy");
    t.once("destroy", r);
    t.source.once("destroy", r);
    canvasTextureCache.set(i, t);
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
