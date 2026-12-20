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
  render(bitmapData, t, r, a, s, vector3d, d, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    let u = this.getPlane(t);
    if (u == null) {
      u = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (u == null) return null;
    let p = u.render(bitmapData, r, a, s, vector3d, d, c, f, l, b, _);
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
  getTextureIdentifier(e, vector3d) {
    return vector3d == null ? super.getTextureIdentifier(e, vector3d) : `${e}_${vector3d.x < 0 ? 0 : 1}`;
  }
  parseLandscapes(e) {
    if (e == null) return;
    let t = Math.random() * 654321;
    for (let r of e.child("landscape").toArray()) {
      if (!this.isXmlElement(r) || !XMLValidator.checkRequiredAttributes(r, ["id"])) continue;
      let a = String(r.attribute("id") ?? "");
      let landscapePlane = new LandscapePlane();
      for (let o of r.child("animatedVisualization").toArray()) {
        if (!this.isXmlElement(o) || !XMLValidator.checkRequiredAttributes(o, ["size"])) continue;
        let intAttribute = this.getIntAttribute(o, "size");
        let c = this.parseNumberAttribute(o, "horizontalAngle", LandscapePlane.HORIZONTAL_ANGLE_DEFAULT);
        let f = this.parseNumberAttribute(o, "verticalAngle", LandscapePlane.VERTICAL_ANGLE_DEFAULT);
        let l = o.child("visualizationLayer").length() + o.child("animationLayer").length();
        let planeVisualization = landscapePlane.createPlaneVisualization(
          intAttribute,
          l,
          this.getGeometry(intAttribute, c, f),
        );
        if (planeVisualization == null) continue;
        Randomizer.setSeed(t);
        let _ = o.children().toArray();
        for (let i = 0; i < _.length; i++) {
          let p = _[i];
          if (this.isXmlElement(p))
            if (String(p.name()) === "visualizationLayer") {
              let m = String(p.attribute("materialId") ?? "");
              let v = m.length > 0 ? this.getMaterial(m) : null;
              let intAttribute = this.getIntAttribute(p, "offset", PlaneVisualizationLayer.DEFAULT_OFFSET);
              let intAttribute2 = this.getIntAttribute(p, "color", LandscapePlane.DEFAULT_COLOR);
              let C =
                String(p.attribute("align") ?? "") === "bottom"
                  ? PlaneVisualizationLayer.ALIGN_BOTTOM
                  : PlaneVisualizationLayer.ALIGN_TOP;
              planeVisualization.setLayer(i, v, intAttribute2, C, intAttribute);
            } else if (String(p.name()) === "animationLayer") {
              planeVisualization.setAnimationLayer(i, p, this.assetCollection);
            }
        }
      }
      landscapePlane.initializeDimensions(this._landscapeWidth, this._landscapeHeight);
      if (!this.addPlane(a, landscapePlane)) {
        landscapePlane.dispose();
      }
    }
  }
  isXmlElement(e) {
    return e != null && typeof e == "object" && "attribute" in e && "child" in e;
  }
};
