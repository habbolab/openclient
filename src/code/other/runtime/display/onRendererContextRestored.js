var applicationRenderer = null;
var rendererContextRestoreCount = 0;
function onRendererContextRestored() {
  rendererContextRestoreCount++;
}
__name(onRendererContextRestored, "onRendererContextRestored");
