var AchievementResolutionCompletedView = class AchievementResolutionCompletedView {
  constructor(controller) {
    this._controller = controller;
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
  show(stuffCode, badgeCode) {
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window != null) {
      this.initializeWindow();
      this._stuffCode = stuffCode;
      this._badgeCode = badgeCode;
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
  addClickListener(elementName) {
    let childByName = this._window?.findChildByName(elementName);
    childByName?.addEventListener(WindowMouseEvent.CLICK, (...args) => this.onMouseClick(args[0]));
  }
  onMouseClick(windowMouseEvent) {
    switch (windowMouseEvent.target?.name) {
      case AchievementResolutionCompletedView.ELEM_CLOSE_BUTTON:
      case AchievementResolutionCompletedView.ELEM_CANCEL_BUTTON:
        this.close();
        break;
    }
  }
  initializeWindow() {
    this._window?.center();
  }
  setBadge(badgeCode) {
    if (this._window == null) return;
    let achievementBadge = this._window.findChildByName("achievement_badge");
    let widget = achievementBadge?.widget;
    let bitmap = achievementBadge?.rootWindow?.findChildByName("bitmap");
    if (bitmap != null) {
      bitmap.assetUri = "common_loading_icon";
    }
    if (widget != null) {
      widget.badgeId = badgeCode;
    }
    if (achievementBadge != null) {
      achievementBadge.visible = true;
    }
  }
};
