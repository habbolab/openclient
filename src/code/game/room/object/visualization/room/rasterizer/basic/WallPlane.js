var WallPlane = class extends Plane {
  static {
    __name(this, "WallPlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  render(e, t, r, a, s, o) {
    let d = this.getPlaneVisualization(a);
    if (d?.geometry == null) return null;
    let c = d.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let f = d.geometry.getScreenPoint(new Vector3d(0, 0, r / d.geometry.scale));
    let l = d.geometry.getScreenPoint(new Vector3d(0, t / d.geometry.scale, 0));
    if (c != null && f != null && l != null) {
      t = Math.round(Math.abs(c.x - l.x));
      r = Math.round(Math.abs(c.y - f.y));
    }
    return d.render(e, t, r, s, o);
  }
};
