function isRenderingToScreen(i) {
  if (i.colorAttachments.length === 0) return false;
  let e = i.colorTexture.resource;
  return globalThis.HTMLCanvasElement && e instanceof HTMLCanvasElement && document.body.contains(e);
}
var initIsRenderingToScreen = __esm(() => {
  "use strict";

  __name(isRenderingToScreen, "isRenderingToScreen");
});
