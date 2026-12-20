var FloorPlane = class extends Plane {
  static {
    __name(this, "FloorPlane");
  }
  static DEFAULT_COLOR = 16777215;
  static HORIZONTAL_ANGLE_DEFAULT = 45;
  static VERTICAL_ANGLE_DEFAULT = 30;
  isStaticForNormal(size, normal, r) {
    return this.getPlaneVisualization(size)?.isStaticForNormal(normal, r) ?? false;
  }
  render(bitmapData, width, height, size, normal, o, d, c) {
    let planeVisualization = this.getPlaneVisualization(size);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(0, height / planeVisualization.geometry.scale, 0),
    );
    let screenPoint3 = planeVisualization.geometry.getScreenPoint(
      new Vector3d(width / planeVisualization.geometry.scale, 0, 0),
    );
    let scaledOffsetX = 0;
    let scaledOffsetY = 0;
    if (screenPoint != null && screenPoint2 != null && screenPoint3 != null) {
      width = Math.round(Math.abs(screenPoint.x - screenPoint3.x));
      height = Math.round(Math.abs(screenPoint.x - screenPoint2.x));
      let unitScreenDelta =
        screenPoint.x - (planeVisualization.geometry.getScreenPoint(new Vector3d(1, 0, 0))?.x ?? screenPoint.x);
      scaledOffsetX = d * Math.trunc(Math.abs(unitScreenDelta));
      scaledOffsetY = c * Math.trunc(Math.abs(unitScreenDelta));
    }
    return planeVisualization.render(bitmapData, width, height, normal, o, scaledOffsetX, scaledOffsetY);
  }
};
