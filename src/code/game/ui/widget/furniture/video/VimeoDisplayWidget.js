var VimeoDisplayWidget = class extends VideoDisplayWidgetBase {
  static {
    __name(this, "VimeoDisplayWidget");
  }
  constructor(e, t, r, a) {
    super(e, t, r, a);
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
  show(e, t, r) {
    this.showDisplayWindow(e, r > 0 ? String(r) : "No configured video id");
  }
};
