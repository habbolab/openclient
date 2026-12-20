var ProgressBar = class ProgressBar {
  constructor(questEngine, window, progressBarWidth, progressKey, hasFrame, o, showAsPercentage = false) {
    this._questEngine = questEngine;
    this._window = window;
    this._progressBarWidth = progressBarWidth;
    this._progressKey = progressKey;
    this._hasFrame = hasFrame;
    this._showAsPercentage = showAsPercentage;
    let c = this._window.findChildByName("progress_bar_cont");
    if (c == null && this._questEngine != null) {
      c = this._questEngine.getXmlWindow("ProgressBar");
      if (c != null) {
        this._window.addChild(c);
        c.x = o.x;
        c.y = o.y;
        c.width = this._progressBarWidth + ProgressBar.CONTAINER_SPACING;
      }
    }
  }
  static {
    __name(this, "ProgressBar");
  }
  static PROGRESS_TEXT_X_OFFSET = 3;
  static CONTAINER_SPACING = 10;
  _currentAmount = 0;
  _maxAmount = 0;
  _scoreAtStartOfLevel = 0;
  _progressItemId = 0;
  _startProgressWidth = 0;
  _currentProgressWidth = 0;
  _update = false;
  refresh(currentAmount, maxAmount, progressItemId, scoreAtStartOfLevel) {
    let s = progressItemId !== this._progressItemId || maxAmount !== this._maxAmount;
    this._maxAmount = maxAmount;
    this._currentAmount = currentAmount;
    this._startProgressWidth = this._currentProgressWidth;
    this._progressItemId = progressItemId;
    this._scoreAtStartOfLevel = scoreAtStartOfLevel;
    if (s) {
      this._currentProgressWidth = this.getProgressWidth(this._currentAmount);
    }
    this._update = true;
    this.updateView();
  }
  set visible(e) {
    let childByName = this._window.findChildByName("progress_bar_cont");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  updateView(e = 0) {
    if (!this._update || this._questEngine == null) return;
    let childByName = this._window.findChildByName("bar_a_bkg");
    let childByName2 = this._window.findChildByName("bar_a_c");
    let childByName3 = this._window.findChildByName("bar_a_r");
    let s = this._window.findChildByName("bar_l");
    let o = this._window.findChildByName("bar_c");
    let d = this._window.findChildByName("bar_r");
    if (childByName == null || childByName2 == null || childByName3 == null || s == null || o == null || d == null)
      return;
    s.visible = this._hasFrame;
    o.visible = this._hasFrame;
    d.visible = this._hasFrame;
    if (this._hasFrame) {
      o.width = this._progressBarWidth;
      d.x = this._progressBarWidth + childByName2.x;
    }
    let progressWidth = this.getProgressWidth(this._currentAmount);
    if (this._currentProgressWidth !== progressWidth) {
      let _ = e / 32;
      let u = progressWidth - this._currentProgressWidth;
      let p = Math.max(1, _ * Math.round(Math.sqrt(Math.abs(u))));
      if (this._currentProgressWidth < progressWidth) {
        this._currentProgressWidth = Math.min(progressWidth, this._currentProgressWidth + p);
      } else {
        this._currentProgressWidth = Math.max(progressWidth, this._currentProgressWidth - p);
      }
    }
    let f = this._currentProgressWidth >= 0;
    childByName.visible = f;
    childByName2.visible = f;
    childByName3.visible = f;
    if (f) {
      let _ = progressWidth - this._startProgressWidth;
      childByName2.blend = _ === 0 ? 1 : 1 - (progressWidth - this._currentProgressWidth) / _;
      childByName2.width = this._currentProgressWidth;
      childByName3.x = this._currentProgressWidth + childByName2.x;
      childByName.width = childByName3.right - childByName2.left;
    }
    this._update = this._currentProgressWidth !== progressWidth;
    let l = this._window.findChildByName("progress_txt");
    if (l == null) return;
    let b = this._update
      ? Math.round((this._currentProgressWidth / this._progressBarWidth) * this._maxAmount)
      : this._currentAmount;
    if (this._showAsPercentage) {
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "progress",
        `${Math.floor(((b * 1) / this._maxAmount) * 100)}`,
      );
    } else {
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "progress",
        `${b + this._scoreAtStartOfLevel}`,
      );
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "limit",
        `${this._maxAmount + this._scoreAtStartOfLevel}`,
      );
    }
    l.caption = this._questEngine.localization.getLocalization(this._progressKey, this._progressKey);
    l.x = ProgressBar.PROGRESS_TEXT_X_OFFSET + childByName2.x + (this._progressBarWidth - l.width) / 2;
  }
  dispose() {
    this._questEngine = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  get isUpdating() {
    return this._update;
  }
  getProgressWidth(e) {
    return this._maxAmount <= 0 ? 0 : Math.max(0, Math.round((this._progressBarWidth * e) / this._maxAmount));
  }
};
