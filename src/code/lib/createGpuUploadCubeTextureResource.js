function createGpuUploadCubeTextureResource(i) {
  return {
    type: "cube",
    upload(e, t, r) {
      let faces = e.faces;
      for (let s = 0; s < gpuCubeFaceOrder.length; s++) {
        let o = gpuCubeFaceOrder[s];
        let d = faces[o];
        (i[d.uploadMethodId] || i.image).upload(d, t, r, s);
      }
    },
  };
}
var gpuCubeFaceOrder;
var initGpuUploadCubeTextureResource = __esm(() => {
  "use strict";

  gpuCubeFaceOrder = ["right", "left", "top", "bottom", "front", "back"];
  __name(createGpuUploadCubeTextureResource, "createGpuUploadCubeTextureResource");
});
