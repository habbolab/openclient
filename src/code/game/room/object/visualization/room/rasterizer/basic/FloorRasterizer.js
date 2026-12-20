var FloorRasterizer = class extends PlaneRasterizer {
  static {
    __name(this, "FloorRasterizer");
  }
  isStaticForNormal(e, t, r, a) {
    let plane = this.getPlane(e) ?? this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    return plane instanceof FloorPlane && plane.isStaticForNormal(t, r, a);
  }
  initializePlanes() {
    let e = this.data?.child("floors") ?? null;
    if (e?.length() != null && e.length() > 0) {
      this.parseFloors(e.toArray()[0]);
    }
  }
  render(bitmapData, t, r, a, s, vector3d, d, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    let u = this.getPlane(t);
    if (u == null) {
      u = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (u == null) return null;
    let p = u.render(bitmapData, r, a, s, vector3d, d, c, f);
    return p != null ? new PlaneBitmapData(p, -1) : null;
  }
  parseFloors(e) {
    if (e != null)
      for (let t of e.child("floor").toArray()) {
        let r = t;
        let a = String(r.attribute("id") ?? "");
        if (a.length === 0) continue;
        let floorPlane = new FloorPlane();
        this.parseVisualizations(floorPlane, r.child("visualization").toArray());
        if (!this.addPlane(a, floorPlane)) {
          floorPlane.dispose();
        }
      }
  }
};
