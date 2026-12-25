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
  show(roomObject, unused, videoId) {
    this.showDisplayWindow(roomObject, videoId > 0 ? String(videoId) : "No configured video id");
  }
};
