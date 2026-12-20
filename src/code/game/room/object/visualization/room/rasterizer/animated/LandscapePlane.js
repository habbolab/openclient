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
  render(
    bitmapData,
    width,
    height,
    size,
    vector3d,
    hasTexture,
    textureOffsetX,
    textureOffsetY,
    textureMaxX,
    textureMaxY,
    time,
  ) {
    let planeVisualization = this.getPlaneVisualization(size);
    if (planeVisualization?.geometry == null) return null;
    let screenPoint = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPointZ = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 0, 1));
    let screenPointY = planeVisualization.geometry.getScreenPoint(new Vector3d(0, 1, 0));
    if (screenPoint == null || screenPointZ == null || screenPointY == null) return null;
    width = Math.round((Math.abs(screenPoint.x - screenPointY.x) * width) / planeVisualization.geometry.scale);
    height = Math.round((Math.abs(screenPoint.y - screenPointZ.y) * height) / planeVisualization.geometry.scale);
    let scaledOffsetX = textureOffsetX * Math.abs(screenPoint.x - screenPointY.x);
    let scaledOffsetY = textureOffsetY * Math.abs(screenPoint.y - screenPointZ.y);
    let scaledWidth = textureMaxX * Math.abs(screenPoint.x - screenPointY.x);
    let scaledHeight = textureMaxY * Math.abs(screenPoint.y - screenPointZ.y);
    return planeVisualization.render(
      bitmapData,
      width,
      height,
      vector3d,
      hasTexture,
      scaledOffsetX,
      scaledOffsetY,
      scaledWidth,
      scaledHeight,
      textureMaxX,
      textureMaxY,
      time,
    );
  }
};
