function isRenderingToScreen(renderTarget) {
  if (renderTarget.colorAttachments.length === 0) return false;
  let resource = renderTarget.colorTexture.resource;
  return globalThis.HTMLCanvasElement && resource instanceof HTMLCanvasElement && document.body.contains(resource);
}
var initIsRenderingToScreen = __esm(() => {
  "use strict";

  __name(isRenderingToScreen, "isRenderingToScreen");
});
