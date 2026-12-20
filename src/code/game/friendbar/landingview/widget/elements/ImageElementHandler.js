var ImageElementHandler = class {
  static {
    __name(this, "ImageElementHandler");
  }
  initialize(landingView, windowModel, parts, genericWidget) {
    let imageWindow = windowModel;
    imageWindow.assetUri = parts[1] ?? "";
    if (parts.length > 2) {
      imageWindow.x = Number.parseInt(parts[2]);
    }
    if (parts.length > 3) {
      imageWindow.y = Number.parseInt(parts[3]);
    }
  }
  refresh() {}
};
