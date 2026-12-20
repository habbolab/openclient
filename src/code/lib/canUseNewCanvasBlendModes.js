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
    let magentaCanvas = createColoredCanvas("#ff00ff");
    let yellowCanvas = createColoredCanvas("#ffff00");
    let context = DOMAdapter.get().createCanvas(6, 1).getContext("2d");
    context.globalCompositeOperation = "multiply";
    context.drawImage(magentaCanvas, 0, 0);
    context.drawImage(yellowCanvas, 2, 0);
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
