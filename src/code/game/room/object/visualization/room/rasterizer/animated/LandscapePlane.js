var LandscapePlane = class extends Plane {
  static {
    __name(this, "LandscapePlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  _widthValue = 0;
  _heightValue = 0;
  isStatic(size) {
    let planeVisualization = this.getPlaneVisualization(size);
    return planeVisualization != null ? !planeVisualization.hasAnimationLayers : super.isStatic(size);
  }
  initializeDimensions(width, height) {
    this._widthValue = Math.max(0, width);
    this._heightValue = Math.max(0, height);
  }
  render(bitmapData, width, height, size, vector3d, o, d, c, f, l, time) {
    let planeVisualization = this.getPlaneVisualization(size);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 1));
    let screenPoint3 = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 1, 0));
    if (screenPoint == null || screenPoint2 == null || screenPoint3 == null) return null;
    width = Math.round((Math.abs(screenPoint.x - screenPoint3.x) * width) / planeVisualization.geometry.scale);
    height = Math.round((Math.abs(screenPoint.y - screenPoint2.y) * height) / planeVisualization.geometry.scale);
    let scaledOffsetX = d * Math.abs(screenPoint.x - screenPoint3.x);
    let scaledOffsetY = c * Math.abs(screenPoint.y - screenPoint2.y);
    let scaledWidth = f * Math.abs(screenPoint.x - screenPoint3.x);
    let scaledHeight = l * Math.abs(screenPoint.y - screenPoint2.y);
    return planeVisualization.render(
      bitmapData,
      width,
      height,
      vector3d,
      o,
      scaledOffsetX,
      scaledOffsetY,
      scaledWidth,
      scaledHeight,
      f,
      l,
      time,
    );
  }
};
