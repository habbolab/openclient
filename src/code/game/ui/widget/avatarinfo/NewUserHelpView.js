var NewUserHelpView = class extends AvatarContextInfoButtonView {
  static {
    __name(this, "NewUserHelpView");
  }
  _caption = "";
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
    this._caption = avatarInfoWidget.localization?.getLocalization("room.enter.infostand.caption", "") ?? "";
    this._fadeStartDelay =
      avatarInfoWidget.configuration?.getInteger("room.enter.infostand.fade.start.delay", 5e3) ?? 5e3;
  }
  static setup(avatarContextInfoButtonView, userId, userName, roomIndex, userType) {
    AvatarContextInfoButtonView.setup(avatarContextInfoButtonView, userId, userName, roomIndex, userType, false);
  }
  updateWindow() {
    let widget = this.widget;
    if (!(widget?.assets == null || widget.windowManager == null)) {
      if (this._window == null) {
        let content = widget.assets.getAssetByName("new_user_help")?.content ?? null;
        this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
        if (this._window == null) return;
        let childByName = this._window.findChildByName("help");
        if (childByName != null) {
          childByName.caption = this._caption;
        }
        this._window.invalidate();
      }
      this.activeView = this._window;
    }
  }
};
