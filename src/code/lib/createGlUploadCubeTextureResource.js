function createGlUploadCubeTextureResource(i) {
  return {
    id: "cube",
    upload(e, t, r, a) {
      let faces = e.faces;
      for (let o = 0; o < glCubeFaceOrder.length; o++) {
        let d = glCubeFaceOrder[o];
        let c = faces[d];
        if (!c.resource) continue;
        (i[c.uploadMethodId] || i.image).upload(
          c,
          t,
          r,
          a,
          GL_TARGETS.TEXTURE_CUBE_MAP_POSITIVE_X + o,
          (t._layerInitMask & (1 << o)) === 0,
        );
        t._layerInitMask |= 1 << o;
      }
      t.width = e.pixelWidth;
      t.height = e.pixelHeight;
    },
  };
}
var glCubeFaceOrder;
var initGlUploadCubeTextureResource = __esm(() => {
  "use strict";

  initGlConst();
  glCubeFaceOrder = ["right", "left", "top", "bottom", "front", "back"];
  __name(createGlUploadCubeTextureResource, "createGlUploadCubeTextureResource");
});
