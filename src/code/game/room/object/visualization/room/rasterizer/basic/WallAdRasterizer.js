var WallAdRasterizer = class extends WallRasterizer {
  static {
    __name(this, "WallAdRasterizer");
  }
  getTextureIdentifier(scale, vector3d) {
    return String(scale);
  }
  initializePlanes() {
    let wallAdsElement = this.data?.child("wallAds") ?? null;
    if (wallAdsElement?.length() != null && wallAdsElement.length() > 0) {
      this.parseWalls(wallAdsElement.toArray()[0]);
    }
  }
  parseWalls(wallAdsElement) {
    if (wallAdsElement != null)
      for (let wallAdNode of wallAdsElement.child("wallAd").toArray()) {
        let wallAdElement = wallAdNode;
        let planeId = String(wallAdElement.attribute("id") ?? "");
        if (planeId.length === 0) continue;
        let wallPlane = new WallPlane();
        this.parseVisualizations(wallPlane, wallAdElement.child("visualization").toArray());
        if (this.getPlane(planeId) == null) {
          this.addPlane(planeId, wallPlane);
        } else {
          wallPlane.dispose();
        }
      }
  }
  render(
    bitmapData,
    type,
    width,
    height,
    scale,
    vector3d,
    useTexture,
    offsetX = 0,
    offsetY = 0,
    maxX = 0,
    maxY = 0,
    timeSinceStartMs = 0,
  ) {
    let plane = this.getPlane(type);
    if (plane == null) {
      plane = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (plane == null) return null;
    let renderedTexture = plane.render(bitmapData, width, height, scale, vector3d, useTexture);
    return renderedTexture != null ? new PlaneBitmapData(renderedTexture, -1) : null;
  }
};
