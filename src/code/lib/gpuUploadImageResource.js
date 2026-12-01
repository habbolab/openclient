var gpuUploadImageResource;
var initGpuUploadImageResource = __esm(() => {
  "use strict";

  initDOMAdapter();
  initWarn();
  gpuUploadImageResource = {
    type: "image",
    upload(i, e, t, r = 0) {
      let a = i.resource;
      if (!a) return;
      if (globalThis.HTMLImageElement && a instanceof HTMLImageElement) {
        let c = DOMAdapter.get().createCanvas(a.width, a.height);
        c.getContext("2d").drawImage(a, 0, 0, a.width, a.height);
        i.resource = c;
        warn("ImageSource: Image element passed, converting to canvas and replacing resource.");
      }
      let s = Math.min(e.width, i.resourceWidth || i.pixelWidth);
      let o = Math.min(e.height, i.resourceHeight || i.pixelHeight);
      let d = i.alphaMode === "premultiply-alpha-on-upload";
      t.device.queue.copyExternalImageToTexture(
        { source: a },
        { texture: e, origin: { x: 0, y: 0, z: r }, premultipliedAlpha: d },
        { width: s, height: o },
      );
    },
  };
});
