var SpacingElementHandler = class {
  static {
    __name(this, "SpacingElementHandler");
  }
  initialize(landingView, windowModel, parts, genericWidget) {
    if (parts.length > 1) {
      windowModel.height = Number.parseInt(parts[1]);
    }
  }
  refresh() {}
};
