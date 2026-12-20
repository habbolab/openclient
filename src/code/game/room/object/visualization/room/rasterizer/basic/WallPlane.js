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
    let heightScreenPoint = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, 0, height / planeVisualization.geometry.scale),
    );
    let widthScreenPoint = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, width / planeVisualization.geometry.scale, 0),
    );
    if (screenPoint != null && heightScreenPoint != null && widthScreenPoint != null) {
      width = Math.round(Math.abs(screenPoint.x - widthScreenPoint.x));
      height = Math.round(Math.abs(screenPoint.y - heightScreenPoint.y));
    }
    return planeVisualization.render(bitmapData, width, height, normal, useTexture);
  }
};
