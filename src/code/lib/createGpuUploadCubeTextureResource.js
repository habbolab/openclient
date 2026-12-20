function createGpuUploadCubeTextureResource(uploaders) {
  return {
    type: "cube",
    upload(source, gpuTexture, gpu) {
      let faces = source.faces;
      for (let faceIndex = 0; faceIndex < gpuCubeFaceOrder.length; faceIndex++) {
        let faceName = gpuCubeFaceOrder[faceIndex];
        let face = faces[faceName];
        (uploaders[face.uploadMethodId] || uploaders.image).upload(face, gpuTexture, gpu, faceIndex);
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
