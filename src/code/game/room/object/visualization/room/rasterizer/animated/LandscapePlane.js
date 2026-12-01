var LandscapePlane = class extends Plane {
  static {
    __name(this, "LandscapePlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  _widthValue = 0;
  _heightValue = 0;
  isStatic(e) {
    let t = this.getPlaneVisualization(e);
    return t != null ? !t.hasAnimationLayers : super.isStatic(e);
  }
  initializeDimensions(e, t) {
    this._widthValue = Math.max(0, e);
    this._heightValue = Math.max(0, t);
  }
  render(e, t, r, a, s, o, d, c, f, l, b) {
    let _ = this.getPlaneVisualization(a);
    if (_?.geometry == null) return null;
    let u = _.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let p = _.geometry.getScreenPoint(new Vector3d(0, 0, 1));
    let m = _.geometry.getScreenPoint(new Vector3d(0, 1, 0));
    if (u == null || p == null || m == null) return null;
    t = Math.round((Math.abs(u.x - m.x) * t) / _.geometry.scale);
    r = Math.round((Math.abs(u.y - p.y) * r) / _.geometry.scale);
    let v = d * Math.abs(u.x - m.x);
    let w = c * Math.abs(u.y - p.y);
    let I = f * Math.abs(u.x - m.x);
    let C = l * Math.abs(u.y - p.y);
    return _.render(e, t, r, s, o, v, w, I, C, f, l, b);
  }
};
