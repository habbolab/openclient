function createColoredCanvas(color) {
  let canvas = DOMAdapter.get().createCanvas(6, 1);
  let context = canvas.getContext("2d");
  context.fillStyle = color;
  context.fillRect(0, 0, 6, 1);
  return canvas;
}
function canUseNewCanvasBlendModes() {
  if (canUseNewCanvasBlendModesValue !== void 0) return canUseNewCanvasBlendModesValue;
  try {
    let coloredCanvas = createColoredCanvas("#ff00ff");
    let coloredCanvas2 = createColoredCanvas("#ffff00");
    let context = DOMAdapter.get().createCanvas(6, 1).getContext("2d");
    context.globalCompositeOperation = "multiply";
    context.drawImage(coloredCanvas, 0, 0);
    context.drawImage(coloredCanvas2, 2, 0);
    let imageData = context.getImageData(2, 0, 1, 1);
    if (!imageData) canUseNewCanvasBlendModesValue = false;
    else {
      let data = imageData.data;
      canUseNewCanvasBlendModesValue = data[0] === 255 && data[1] === 0 && data[2] === 0;
    }
  } catch {
    canUseNewCanvasBlendModesValue = false;
  }
  return canUseNewCanvasBlendModesValue;
}
var canUseNewCanvasBlendModesValue;
var initCanUseNewCanvasBlendModes = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(createColoredCanvas, "createColoredCanvas");
  __name(canUseNewCanvasBlendModes, "canUseNewCanvasBlendModes");
});
