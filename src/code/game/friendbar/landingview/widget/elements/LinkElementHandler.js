var LinkElementHandler = class {
  static {
    __name(this, "LinkElementHandler");
  }
  _landingView = null;
  _url = "";
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
  }
  initialize(landingView, windowModel, parts, genericWidget) {
    this._landingView = landingView;
    this._url = parts[2] ?? "";
    windowModel.procedure = this.onLink;
    windowModel.findChildByName("link_txt").caption = "${" + (parts[1] ?? "") + "}";
  }
  refresh() {}
  onLink = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._landingView != null) {
      this._landingView.windowManager?.alert(
        "${catalog.alert.external.link.title}",
        "${catalog.alert.external.link.desc}",
        0,
        null,
      );
      HabboWebTools.openWebPage(this._url);
      this._landingView.tracking?.trackGoogle("landingView", "click_link");
    }
  }, "onLink");
};
