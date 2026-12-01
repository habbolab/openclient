var AchievementResolutionProgressView = class AchievementResolutionProgressView {
  constructor(e) {
    this._controller = e;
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
  show(e, t, r, a, s, o) {
    if (this._controller != null) {
      if (this._window == null) {
        this.createWindow();
      }
      if (this._window != null) {
        if (t !== this._achievementId) {
          this.initializeWindow();
          this._window.center();
        }
        this._stuffId = e;
        this._achievementId = t;
        this._badgeCode = r;
        this.setProgress(a, s);
        this.setBadge(this._badgeCode);
        this.setLocalizations();
        this.setCountdown(o);
        this._window.visible = true;
      }
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  setProgress(e, t) {
    if (this._window == null || this._controller == null) return;
    let r = Math.min(1, t > 0 ? e / t : 0);
    if (r > 0) {
      this._window.setVisibleChildren(true, [
        AchievementResolutionProgressView.PROGRESSBAR_LEFT,
        AchievementResolutionProgressView.PROGRESSBAR_MID,
      ]);
      let s = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_RIGHT);
      if (s != null) {
        s.visible = r === 1;
      }
    }
    let a = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_MID);
    if (a != null) {
      a.width = this._progressBarFullWidth * r;
    }
    this._controller.questEngine.localization.registerParameter(
      "resolution.progress.progress",
      "progress",
      e.toString(),
    );
    this._controller.questEngine.localization.registerParameter("resolution.progress.progress", "total", t.toString());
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
  setLocalizations() {
    if (this._window == null || this._controller == null) return;
    let e = this._window.findChildByName("achievement.name");
    let t = this._window.findChildByName("achievement.desc");
    if (e != null) {
      e.caption = this._controller.questEngine.localization.getBadgeName(this._badgeCode);
    }
    if (t != null) {
      t.caption = this._controller.questEngine.localization.getBadgeDesc(this._badgeCode);
    }
  }
  setCountdown(e) {
    if (this._window == null) return;
    let r = this._window.findChildByName("time_left_widget")?.widget;
    if (r != null) {
      r.seconds = e;
      r.running = true;
    }
  }
  createWindow() {
    if (
      this._controller == null ||
      ((this._window = this._controller.questEngine.getXmlWindow("AchievementResolutionProgress")),
      this._window == null)
    )
      return;
    let e = this._window.findChildByTag("close");
    let t = this._window.findChildByName("reset_button");
    let r = this._window.findChildByName(AchievementResolutionProgressView.PROGRESSBAR_MID);
    if (e != null) {
      e.procedure = (...a) => this.onWindowClose(a[0], a[1]);
    }
    if (t != null) {
      t.procedure = (...a) => this.onResetButton(a[0], a[1]);
    }
    this._progressBarFullWidth = r?.width ?? 0;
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
  onWindowClose(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  onResetButton(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._controller?.resetResolution(this._stuffId);
      this.close();
    }
  }
};
