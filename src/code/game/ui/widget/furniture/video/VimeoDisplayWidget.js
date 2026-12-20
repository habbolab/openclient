var VimeoDisplayWidget = class extends VideoDisplayWidgetBase {
  static {
    __name(this, "VimeoDisplayWidget");
  }
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.ownHandler.widget = this;
  }
  get assetName() {
    return "vimeo_viewer_xml";
  }
  get displayCaption() {
    return "Vimeo Display";
  }
  get ownHandler() {
    return this._widgetHandler;
  }
  show(roomObject, t, r) {
    this.showDisplayWindow(roomObject, r > 0 ? String(r) : "No configured video id");
  }
};
