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
    let planeVisualization = this.getPlaneVisualization(e);
    return planeVisualization != null ? !planeVisualization.hasAnimationLayers : super.isStatic(e);
  }
  initializeDimensions(e, t) {
    this._widthValue = Math.max(0, e);
    this._heightValue = Math.max(0, t);
  }
  render(bitmapData, t, r, a, vector3d, o, d, c, f, l, b) {
    let planeVisualization = this.getPlaneVisualization(a);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 1));
    let screenPoint3 = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 1, 0));
    if (screenPoint == null || screenPoint2 == null || screenPoint3 == null) return null;
    t = Math.round((Math.abs(screenPoint.x - screenPoint3.x) * t) / planeVisualization.geometry.scale);
    r = Math.round((Math.abs(screenPoint.y - screenPoint2.y) * r) / planeVisualization.geometry.scale);
    let v = d * Math.abs(screenPoint.x - screenPoint3.x);
    let w = c * Math.abs(screenPoint.y - screenPoint2.y);
    let I = f * Math.abs(screenPoint.x - screenPoint3.x);
    let C = l * Math.abs(screenPoint.y - screenPoint2.y);
    return planeVisualization.render(bitmapData, t, r, vector3d, o, v, w, I, C, f, l, b);
  }
};
