var gpuUploadImageResource;
var initGpuUploadImageResource = __esm(() => {
  "use strict";

  initDOMAdapter();
  initWarn();
  gpuUploadImageResource = {
    type: "image",
    upload(i, e, t, r = 0) {
      let resource = i.resource;
      if (!resource) return;
      if (globalThis.HTMLImageElement && resource instanceof HTMLImageElement) {
        let canvas = DOMAdapter.get().createCanvas(resource.width, resource.height);
        canvas.getContext("2d").drawImage(resource, 0, 0, resource.width, resource.height);
        i.resource = canvas;
        warn("ImageSource: Image element passed, converting to canvas and replacing resource.");
      }
      let s = Math.min(e.width, i.resourceWidth || i.pixelWidth);
      let o = Math.min(e.height, i.resourceHeight || i.pixelHeight);
      let d = i.alphaMode === "premultiply-alpha-on-upload";
      t.device.queue.copyExternalImageToTexture(
        { source: resource },
        { texture: e, origin: { x: 0, y: 0, z: r }, premultipliedAlpha: d },
        { width: s, height: o },
      );
    },
  };
});
