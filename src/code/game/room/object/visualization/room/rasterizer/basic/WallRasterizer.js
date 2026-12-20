var WallRasterizer = class extends PlaneRasterizer {
  static {
    __name(this, "WallRasterizer");
  }
  initializePlanes() {
    let wallsElement = this.data?.child("walls") ?? null;
    if (wallsElement?.length() != null && wallsElement.length() > 0) {
      this.parseWalls(wallsElement.toArray()[0]);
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
  getTextureIdentifier(scale, vector3d) {
    return vector3d != null
      ? `${scale}_${vector3d.x}_${vector3d.y}_${vector3d.z}`
      : super.getTextureIdentifier(scale, vector3d);
  }
  parseWalls(wallsElement) {
    if (wallsElement != null)
      for (let wallNode of wallsElement.child("wall").toArray()) {
        let wallElement = wallNode;
        let planeId = String(wallElement.attribute("id") ?? "");
        if (planeId.length === 0) continue;
        let wallPlane = new WallPlane();
        this.parseVisualizations(wallPlane, wallElement.child("visualization").toArray());
        if (!this.addPlane(planeId, wallPlane)) {
          wallPlane.dispose();
        }
      }
  }
};
