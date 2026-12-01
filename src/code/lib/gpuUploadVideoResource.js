var gpuUploadVideoResource;
var initGpuUploadVideoResource = __esm(() => {
  "use strict";

  initGpuUploadImageResource();
  gpuUploadVideoResource = {
    type: "video",
    upload(i, e, t, r) {
      gpuUploadImageResource.upload(i, e, t, r);
    },
  };
});
