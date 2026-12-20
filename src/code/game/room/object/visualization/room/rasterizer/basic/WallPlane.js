var WallPlane = class extends Plane {
  static {
    __name(this, "WallPlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  render(bitmapData, width, height, size, normal, useTexture) {
    let planeVisualization = this.getPlaneVisualization(size);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, 0, height / planeVisualization.geometry.scale),
    );
    let screenPoint3 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, width / planeVisualization.geometry.scale, 0),
    );
    if (screenPoint != null && screenPoint2 != null && screenPoint3 != null) {
      width = Math.round(Math.abs(screenPoint.x - screenPoint3.x));
      height = Math.round(Math.abs(screenPoint.y - screenPoint2.y));
    }
    return planeVisualization.render(bitmapData, width, height, normal, useTexture);
  }
};
