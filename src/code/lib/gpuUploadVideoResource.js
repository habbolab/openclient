var gpuUploadVideoResource;
var initGpuUploadVideoResource = __esm(() => {
  "use strict";

  initGpuUploadImageResource();
  gpuUploadVideoResource = {
    type: "video",
    upload(source, texture, gpu, layer) {
      gpuUploadImageResource.upload(source, texture, gpu, layer);
    },
  };
});
