var YoutubeDisplayWidget = class extends VideoDisplayWidgetBase {
  static {
    __name(this, "YoutubeDisplayWidget");
  }
  constructor(handler, windowManager, assets, localizations) {
    super(handler, windowManager, assets, localizations);
    this.ownHandler.widget = this;
  }
  get assetName() {
    return "video_viewer_xml";
  }
  get displayCaption() {
    return "YouTube Display";
  }
  get ownHandler() {
    return this._widgetHandler;
  }
  show(roomObject, unused) {
    this.showDisplayWindow(roomObject, `Furniture id: ${roomObject.getId()}`);
  }
};
