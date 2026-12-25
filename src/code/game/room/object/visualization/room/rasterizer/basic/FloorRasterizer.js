var FloorRasterizer = class extends PlaneRasterizer {
  static {
    __name(this, "FloorRasterizer");
  }
  isStaticForNormal(type, size, normal, hasTexture) {
    let plane = this.getPlane(type) ?? this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    return plane instanceof FloorPlane && plane.isStaticForNormal(size, normal, hasTexture);
  }
  initializePlanes() {
    let floors = this.data?.child("floors") ?? null;
    if (floors?.length() != null && floors.length() > 0) {
      this.parseFloors(floors.toArray()[0]);
    }
  }
  render(
    bitmapData,
    type,
    width,
    height,
    size,
    vector3d,
    useTexture,
    offsetX = 0,
    offsetY = 0,
    maxX = 0,
    maxY = 0,
    unused = 0,
  ) {
    let plane = this.getPlane(type);
    if (plane == null) {
      plane = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (plane == null) return null;
    let renderedBitmap = plane.render(bitmapData, width, height, size, vector3d, useTexture, offsetX, offsetY);
    return renderedBitmap != null ? new PlaneBitmapData(renderedBitmap, -1) : null;
  }
  parseFloors(floors) {
    if (floors != null)
      for (let floorNode of floors.child("floor").toArray()) {
        let floor = floorNode;
        let id = String(floor.attribute("id") ?? "");
        if (id.length === 0) continue;
        let floorPlane = new FloorPlane();
        this.parseVisualizations(floorPlane, floor.child("visualization").toArray());
        if (!this.addPlane(id, floorPlane)) {
          floorPlane.dispose();
        }
      }
  }
};
