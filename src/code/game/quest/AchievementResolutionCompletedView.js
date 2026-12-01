var AchievementResolutionCompletedView = class AchievementResolutionCompletedView {
  constructor(e) {
    this._controller = e;
  }
  static {
    __name(this, "AchievementResolutionCompletedView");
  }
  static ELEM_CANCEL_BUTTON = "cancel_button";
  static ELEM_CLOSE_BUTTON = "header_button_close";
  _badgeCode = "";
  _stuffCode = "";
  _window = null;
  dispose() {
    this._controller = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._controller == null;
  }
  get visible() {
    return this._window?.visible === true;
  }
  show(e, t) {
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window != null) {
      this.initializeWindow();
      this._stuffCode = e;
      this._badgeCode = t;
      this.setBadge(this._badgeCode);
      this._window.visible = true;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  createWindow() {
    if (this._controller != null) {
      this._window = this._controller.questEngine.getXmlWindow("AchievementResolutionCompleted");
      if (this._window != null) {
        this.addClickListener(AchievementResolutionCompletedView.ELEM_CLOSE_BUTTON);
        this.addClickListener(AchievementResolutionCompletedView.ELEM_CANCEL_BUTTON);
      }
    }
  }
  addClickListener(e) {
    let t = this._window?.findChildByName(e);
    t?.addEventListener(WindowMouseEvent.CLICK, (...r) => this.onMouseClick(r[0]));
  }
  onMouseClick(e) {
    switch (e.target?.name) {
      case AchievementResolutionCompletedView.ELEM_CLOSE_BUTTON:
      case AchievementResolutionCompletedView.ELEM_CANCEL_BUTTON:
        this.close();
        break;
    }
  }
  initializeWindow() {
    this._window?.center();
  }
  setBadge(e) {
    if (this._window == null) return;
    let t = this._window.findChildByName("achievement_badge");
    let r = t?.widget;
    let s = t?.rootWindow?.findChildByName("bitmap");
    if (s != null) {
      s.assetUri = "common_loading_icon";
    }
    if (r != null) {
      r.badgeId = e;
    }
    if (t != null) {
      t.visible = true;
    }
  }
};
