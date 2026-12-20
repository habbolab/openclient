var WallRasterizer = class extends PlaneRasterizer {
  static {
    __name(this, "WallRasterizer");
  }
  initializePlanes() {
    let e = this.data?.child("walls") ?? null;
    if (e?.length() != null && e.length() > 0) {
      this.parseWalls(e.toArray()[0]);
    }
  }
  render(bitmapData, t, r, a, s, vector3d, d, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    let u = this.getPlane(t);
    if (u == null) {
      u = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (u == null) return null;
    let p = u.render(bitmapData, r, a, s, vector3d, d);
    return p != null ? new PlaneBitmapData(p, -1) : null;
  }
  getTextureIdentifier(e, vector3d) {
    return vector3d != null
      ? `${e}_${vector3d.x}_${vector3d.y}_${vector3d.z}`
      : super.getTextureIdentifier(e, vector3d);
  }
  parseWalls(e) {
    if (e != null)
      for (let t of e.child("wall").toArray()) {
        let r = t;
        let a = String(r.attribute("id") ?? "");
        if (a.length === 0) continue;
        let wallPlane = new WallPlane();
        this.parseVisualizations(wallPlane, r.child("visualization").toArray());
        if (!this.addPlane(a, wallPlane)) {
          wallPlane.dispose();
        }
      }
  }
};
