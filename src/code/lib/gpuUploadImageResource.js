var gpuUploadImageResource;
var initGpuUploadImageResource = __esm(() => {
  "use strict";

  initDOMAdapter();
  initWarn();
  gpuUploadImageResource = {
    type: "image",
    upload(source, texture, gpu, layer = 0) {
      let resource = source.resource;
      if (!resource) return;
      if (globalThis.HTMLImageElement && resource instanceof HTMLImageElement) {
        let canvas = DOMAdapter.get().createCanvas(resource.width, resource.height);
        canvas.getContext("2d").drawImage(resource, 0, 0, resource.width, resource.height);
        source.resource = canvas;
        warn("ImageSource: Image element passed, converting to canvas and replacing resource.");
      }
      let width = Math.min(texture.width, source.resourceWidth || source.pixelWidth);
      let height = Math.min(texture.height, source.resourceHeight || source.pixelHeight);
      let premultipliedAlpha = source.alphaMode === "premultiply-alpha-on-upload";
      gpu.device.queue.copyExternalImageToTexture(
        { source: resource },
        { texture, origin: { x: 0, y: 0, z: layer }, premultipliedAlpha },
        { width, height },
      );
    },
  };
});
