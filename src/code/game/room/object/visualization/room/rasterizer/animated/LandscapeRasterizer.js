var LandscapeRasterizer = class LandscapeRasterizer extends PlaneRasterizer {
  static {
    __name(this, "LandscapeRasterizer");
  }
  static UPDATE_INTERVAL = 500;
  _landscapeWidth = 0;
  _landscapeHeight = 0;
  initializeDimensions(e, t) {
    this._landscapeWidth = Math.max(0, e);
    this._landscapeHeight = Math.max(0, t);
    return true;
  }
  initializePlanes() {
    let e = this.data?.child("landscapes") ?? null;
    if (e?.length() != null && e.length() > 0) {
      this.parseLandscapes(e.toArray()[0]);
    }
  }
  render(e, t, r, a, s, o, d, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    let u = this.getPlane(t);
    if (u == null) {
      u = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (u == null) return null;
    let p = u.render(e, r, a, s, o, d, c, f, l, b, _);
    return p == null
      ? null
      : !u.isStatic(s) && LandscapeRasterizer.UPDATE_INTERVAL > 0
        ? new PlaneBitmapData(
            p,
            Math.round(_ / LandscapeRasterizer.UPDATE_INTERVAL) * LandscapeRasterizer.UPDATE_INTERVAL +
              LandscapeRasterizer.UPDATE_INTERVAL,
          )
        : new PlaneBitmapData(p, -1);
  }
  getTextureIdentifier(e, t) {
    return t == null ? super.getTextureIdentifier(e, t) : `${e}_${t.x < 0 ? 0 : 1}`;
  }
  parseLandscapes(e) {
    if (e == null) return;
    let t = Math.random() * 654321;
    for (let r of e.child("landscape").toArray()) {
      if (!this.isXmlElement(r) || !XMLValidator.checkRequiredAttributes(r, ["id"])) continue;
      let a = String(r.attribute("id") ?? "");
      let s = new LandscapePlane();
      for (let o of r.child("animatedVisualization").toArray()) {
        if (!this.isXmlElement(o) || !XMLValidator.checkRequiredAttributes(o, ["size"])) continue;
        let d = this.getIntAttribute(o, "size");
        let c = this.parseNumberAttribute(o, "horizontalAngle", LandscapePlane.HORIZONTAL_ANGLE_DEFAULT);
        let f = this.parseNumberAttribute(o, "verticalAngle", LandscapePlane.VERTICAL_ANGLE_DEFAULT);
        let l = o.child("visualizationLayer").length() + o.child("animationLayer").length();
        let b = s.createPlaneVisualization(d, l, this.getGeometry(d, c, f));
        if (b == null) continue;
        Randomizer.setSeed(t);
        let _ = o.children().toArray();
        for (let u = 0; u < _.length; u++) {
          let p = _[u];
          if (this.isXmlElement(p))
            if (String(p.name()) === "visualizationLayer") {
              let m = String(p.attribute("materialId") ?? "");
              let v = m.length > 0 ? this.getMaterial(m) : null;
              let w = this.getIntAttribute(p, "offset", PlaneVisualizationLayer.DEFAULT_OFFSET);
              let I = this.getIntAttribute(p, "color", LandscapePlane.DEFAULT_COLOR);
              let C =
                String(p.attribute("align") ?? "") === "bottom"
                  ? PlaneVisualizationLayer.ALIGN_BOTTOM
                  : PlaneVisualizationLayer.ALIGN_TOP;
              b.setLayer(u, v, I, C, w);
            } else if (String(p.name()) === "animationLayer") {
              b.setAnimationLayer(u, p, this.assetCollection);
            }
        }
      }
      s.initializeDimensions(this._landscapeWidth, this._landscapeHeight);
      if (!this.addPlane(a, s)) {
        s.dispose();
      }
    }
  }
  isXmlElement(e) {
    return e != null && typeof e == "object" && "attribute" in e && "child" in e;
  }
};
