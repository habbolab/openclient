var NewUserHelpView = class extends AvatarContextInfoButtonView {
  static {
    __name(this, "NewUserHelpView");
  }
  _caption = "";
  constructor(e) {
    super(e);
    this._caption = e.localization?.getLocalization("room.enter.infostand.caption", "") ?? "";
    this._fadeStartDelay = e.configuration?.getInteger("room.enter.infostand.fade.start.delay", 5e3) ?? 5e3;
  }
  static setup(e, t, r, a, s) {
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
  }
  updateWindow() {
    let e = this.widget;
    if (!(e?.assets == null || e.windowManager == null)) {
      if (this._window == null) {
        let t = e.assets.getAssetByName("new_user_help")?.content ?? null;
        this._window = t != null ? e.windowManager.buildFromXML(t, 0) : null;
        if (this._window == null) return;
        let r = this._window.findChildByName("help");
        if (r != null) {
          r.caption = this._caption;
        }
        this._window.invalidate();
      }
      this.activeView = this._window;
    }
  }
};
