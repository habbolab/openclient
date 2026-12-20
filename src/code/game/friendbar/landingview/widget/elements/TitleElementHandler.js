var TitleElementHandler = class {
  static {
    __name(this, "TitleElementHandler");
  }
  _alwaysFloating = false;
  initialize(landingView, windowModel, parts, genericWidget) {
    let titleWindow = windowModel;
    let localizationKey = parts[1] ?? "";
    this._alwaysFloating = parts.length > 2 ? parts[2] === "true" : false;
    titleWindow.findChildByName("title_txt")?.setParamFlag?.(0, true);
    titleWindow.findChildByName("title_txt").caption = "${" + localizationKey + "}";
    HabboLandingView.positionAfterAndStretch(titleWindow, "title_txt", "hdr_line");
  }
  isFloating(isWideSlot) {
    return isWideSlot || this._alwaysFloating;
  }
  refresh() {}
};
