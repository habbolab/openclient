var AchievementResolutionProgressView = class AchievementResolutionProgressView {
  constructor(controller) {
    this._controller = controller;
  }
  static {
    __name(this, "AchievementResolutionProgressView");
  }
  static PROGRESSBAR_LEFT = "achieved_left";
  static PROGRESSBAR_MID = "achieved_mid";
  static PROGRESSBAR_RIGHT = "achieved_right";
  _achievementId = 0;
  _badgeCode = "";
  _progressBarFullWidth = 0;
  _stuffId = 0;
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._controller = null;
  }
  get disposed() {
    return this._controller == null;
  }
  get achievementId() {
    return this._achievementId;
  }
  get stuffId() {
    return this._stuffId;
  }
  get visible() {
    return this._window?.visible === true;
  }
  show(stuffId, achievementId, badgeCode, progress, total, secondsLeft) {
    if (this._controller != null) {
      if (this._window == null) {
        this.createWindow();
      }
      if (this._window != null) {
        if (achievementId !== this._achievementId) {
          this.initializeWindow();
          this._window.center();
        }
        this._stuffId = stuffId;
        this._achievementId = achievementId;
        this._badgeCode = badgeCode;
        this.setProgress(progress, total);
        this.setBadge(this._badgeCode);
        this.setLocalizations();
        this.setCountdown(secondsLeft);
        this._window.visible = true;
      }
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  setProgress(progress, total) {
    if (this._window == null || this._controller == null) return;
    let ratio = Math.min(1, total > 0 ? progress / total : 0);
    if (ratio > 0) {
      this._window.setVisibleChildren(true, [
        AchievementResolutionProgressView.PROGRESSBAR_LEFT,
        AchievementResolutionProgressView.PROGRESSBAR_MID,
      ]);
      let childByName = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_RIGHT);
      if (childByName != null) {
        childByName.visible = ratio === 1;
      }
    }
    let childByName = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_MID);
    if (childByName != null) {
      childByName.width = this._progressBarFullWidth * ratio;
    }
    this._controller.questEngine.localization.registerParameter(
      "resolution.progress.progress",
      "progress",
      progress.toString(),
    );
    this._controller.questEngine.localization.registerParameter(
      "resolution.progress.progress",
      "total",
      total.toString(),
    );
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
  setLocalizations() {
    if (this._window == null || this._controller == null) return;
    let achievementName = this._window.findChildByName("achievement.name");
    let achievementDescription = this._window.findChildByName("achievement.desc");
    if (achievementName != null) {
      achievementName.caption = this._controller.questEngine.localization.getBadgeName(this._badgeCode);
    }
    if (achievementDescription != null) {
      achievementDescription.caption = this._controller.questEngine.localization.getBadgeDesc(this._badgeCode);
    }
  }
  setCountdown(secondsLeft) {
    if (this._window == null) return;
    let widget = this._window.findChildByName("time_left_widget")?.widget;
    if (widget != null) {
      widget.seconds = secondsLeft;
      widget.running = true;
    }
  }
  createWindow() {
    if (
      this._controller == null ||
      ((this._window = this._controller.questEngine.getXmlWindow("AchievementResolutionProgress")),
      this._window == null)
    )
      return;
    let close = this._window.findChildByTag("close");
    let resetButton = this._window.findChildByName("reset_button");
    let childByName2 = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_MID);
    if (close != null) {
      close.procedure = (...args) => this.onWindowClose(args[0], args[1]);
    }
    if (resetButton != null) {
      resetButton.procedure = (...args) => this.onResetButton(args[0], args[1]);
    }
    this._progressBarFullWidth = childByName2?.width ?? 0;
  }
  initializeWindow() {
    if (this._window != null) {
      this._window.center();
      this._window.setVisibleChildren(false, [
        AchievementResolutionProgressView.PROGRESSBAR_LEFT,
        AchievementResolutionProgressView.PROGRESSBAR_MID,
        AchievementResolutionProgressView.PROGRESSBAR_RIGHT,
      ]);
    }
  }
  onWindowClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  onResetButton(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._controller?.resetResolution(this._stuffId);
      this.close();
    }
  }
};
