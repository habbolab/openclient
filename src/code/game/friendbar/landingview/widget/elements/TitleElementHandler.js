var TitleElementHandler = class {
  static {
    __name(this, "TitleElementHandler");
  }
  _alwaysFloating = false;
  initialize(landingView, windowModel, r, genericWidget) {
    let s = windowModel;
    let o = r[1] ?? "";
    this._alwaysFloating = r.length > 2 ? r[2] === "true" : false;
    s.findChildByName("title_txt")?.setParamFlag?.(0, true);
    s.findChildByName("title_txt").caption = "${" + o + "}";
    HabboLandingView.positionAfterAndStretch(s, "title_txt", "hdr_line");
  }
  isFloating(e) {
    return e || this._alwaysFloating;
  }
  refresh() {}
};
