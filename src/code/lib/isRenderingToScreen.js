function isRenderingToScreen(i) {
  if (i.colorAttachments.length === 0) return false;
  let resource = i.colorTexture.resource;
  return globalThis.HTMLCanvasElement && resource instanceof HTMLCanvasElement && document.body.contains(resource);
}
var initIsRenderingToScreen = __esm(() => {
  "use strict";

  __name(isRenderingToScreen, "isRenderingToScreen");
});
