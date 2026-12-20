function getCanvasTexture(canvas, sourceOptions) {
  if (!canvasTextureCache.has(canvas)) {
    let texture = new Texture({ source: new CanvasSource({ resource: canvas, ...sourceOptions }) });
    let onDestroy = __name(() => {
      if (canvasTextureCache.get(canvas) === texture) {
        canvasTextureCache.delete(canvas);
      }
    }, "onDestroy");
    texture.once("destroy", onDestroy);
    texture.source.once("destroy", onDestroy);
    canvasTextureCache.set(canvas, texture);
  }
  return canvasTextureCache.get(canvas);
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
