function mapViewDimensionToGlTarget(i) {
  return {
    "2d": i.TEXTURE_2D,
    cube: i.TEXTURE_CUBE_MAP,
    "1d": null,
    "3d": i?.TEXTURE_3D || null,
    "2d-array": i?.TEXTURE_2D_ARRAY || null,
    "cube-array": i?.TEXTURE_CUBE_MAP_ARRAY || null,
  };
}
var initMapViewDimensionToGlTarget = __esm(() => {
  "use strict";

  __name(mapViewDimensionToGlTarget, "mapViewDimensionToGlTarget");
});
