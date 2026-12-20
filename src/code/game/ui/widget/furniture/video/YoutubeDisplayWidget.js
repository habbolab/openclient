var YoutubeDisplayWidget = class extends VideoDisplayWidgetBase {
  static {
    __name(this, "YoutubeDisplayWidget");
  }
  constructor(e, t, r, a) {
    super(e, t, r, a);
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
  show(roomObject, t) {
    this.showDisplayWindow(roomObject, `Furniture id: ${roomObject.getId()}`);
  }
};
