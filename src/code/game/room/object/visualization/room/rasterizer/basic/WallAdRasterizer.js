var WallAdRasterizer = class extends WallRasterizer {
  static {
    __name(this, "WallAdRasterizer");
  }
  getTextureIdentifier(e, vector3d) {
    return String(e);
  }
  initializePlanes() {
    let e = this.data?.child("wallAds") ?? null;
    if (e?.length() != null && e.length() > 0) {
      this.parseWalls(e.toArray()[0]);
    }
  }
  parseWalls(e) {
    if (e != null)
      for (let t of e.child("wallAd").toArray()) {
        let r = t;
        let a = String(r.attribute("id") ?? "");
        if (a.length === 0) continue;
        let wallPlane = new WallPlane();
        this.parseVisualizations(wallPlane, r.child("visualization").toArray());
        if (this.getPlane(a) == null) {
          this.addPlane(a, wallPlane);
        } else {
          wallPlane.dispose();
        }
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
};
