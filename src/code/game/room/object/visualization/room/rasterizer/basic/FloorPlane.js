var FloorPlane = class extends Plane {
  static {
    __name(this, "FloorPlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  isStaticForNormal(e, t, r) {
    return this.getPlaneVisualization(e)?.isStaticForNormal(t, r) ?? false;
  }
  render(e, t, r, a, s, o, d, c) {
    let planeVisualization = this.getPlaneVisualization(a);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, r / planeVisualization.geometry.scale, 0),
    );
    let screenPoint3 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(t / planeVisualization.geometry.scale, 0, 0),
    );
    let u = 0;
    let p = 0;
    if (screenPoint != null && screenPoint2 != null && screenPoint3 != null) {
      t = Math.round(Math.abs(screenPoint.x - screenPoint3.x));
      r = Math.round(Math.abs(screenPoint.x - screenPoint2.x));
      let m = screenPoint.x - (planeVisualization.geometry.getScreenPoint(new Vector3d(1, 0, 0))?.x ?? screenPoint.x);
      u = d * Math.trunc(Math.abs(m));
      p = c * Math.trunc(Math.abs(m));
    }
    return planeVisualization.render(e, t, r, s, o, u, p);
  }
};
