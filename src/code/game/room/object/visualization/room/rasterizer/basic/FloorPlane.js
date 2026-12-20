var FloorPlane = class extends Plane {
  static {
    __name(this, "FloorPlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  isStaticForNormal(size, normal, hasTexture) {
    return this.getPlaneVisualization(size)?.isStaticForNormal(normal, hasTexture) ?? false;
  }
  render(bitmapData, width, height, size, normal, useTexture, offsetX, offsetY) {
    let planeVisualization = this.getPlaneVisualization(size);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let heightScreenPoint = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, height / planeVisualization.geometry.scale, 0),
    );
    let widthScreenPoint = planeVisualization.geometry.getScreenPoint(
      new Vector3d(width / planeVisualization.geometry.scale, 0, 0),
    );
    let scaledOffsetX = 0;
    let scaledOffsetY = 0;
    if (screenPoint != null && heightScreenPoint != null && widthScreenPoint != null) {
      width = Math.round(Math.abs(screenPoint.x - widthScreenPoint.x));
      height = Math.round(Math.abs(screenPoint.x - heightScreenPoint.x));
      let unitScreenDelta =
        screenPoint.x - (planeVisualization.geometry.getScreenPoint(new Vector3d(1, 0, 0))?.x ?? screenPoint.x);
      scaledOffsetX = offsetX * Math.trunc(Math.abs(unitScreenDelta));
      scaledOffsetY = offsetY * Math.trunc(Math.abs(unitScreenDelta));
    }
    return planeVisualization.render(bitmapData, width, height, normal, useTexture, scaledOffsetX, scaledOffsetY);
  }
};
