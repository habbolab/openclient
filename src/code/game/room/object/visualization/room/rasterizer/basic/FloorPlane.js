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
    let f = this.getPlaneVisualization(a);
    if (f?.geometry == null) return null;
    let l = f.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let b = f.geometry.getScreenPoint(new Vector3d(0, r / f.geometry.scale, 0));
    let _ = f.geometry.getScreenPoint(new Vector3d(t / f.geometry.scale, 0, 0));
    let u = 0;
    let p = 0;
    if (l != null && b != null && _ != null) {
      t = Math.round(Math.abs(l.x - _.x));
      r = Math.round(Math.abs(l.x - b.x));
      let m = l.x - (f.geometry.getScreenPoint(new Vector3d(1, 0, 0))?.x ?? l.x);
      u = d * Math.trunc(Math.abs(m));
      p = c * Math.trunc(Math.abs(m));
    }
    return f.render(e, t, r, s, o, u, p);
  }
};
