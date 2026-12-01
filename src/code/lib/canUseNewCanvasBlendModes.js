function createColoredCanvas(i) {
  let e = DOMAdapter.get().createCanvas(6, 1);
  let t = e.getContext("2d");
  t.fillStyle = i;
  t.fillRect(0, 0, 6, 1);
  return e;
}
function canUseNewCanvasBlendModes() {
  if (canUseNewCanvasBlendModesValue !== void 0) return canUseNewCanvasBlendModesValue;
  try {
    let i = createColoredCanvas("#ff00ff");
    let e = createColoredCanvas("#ffff00");
    let r = DOMAdapter.get().createCanvas(6, 1).getContext("2d");
    r.globalCompositeOperation = "multiply";
    r.drawImage(i, 0, 0);
    r.drawImage(e, 2, 0);
    let a = r.getImageData(2, 0, 1, 1);
    if (!a) canUseNewCanvasBlendModesValue = false;
    else {
      let s = a.data;
      canUseNewCanvasBlendModesValue = s[0] === 255 && s[1] === 0 && s[2] === 0;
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
