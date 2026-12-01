var ProgressBar = class ProgressBar {
  constructor(e, t, r, a, s, o, d = false) {
    this._questEngine = e;
    this._window = t;
    this._progressBarWidth = r;
    this._progressKey = a;
    this._hasFrame = s;
    this._showAsPercentage = d;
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
  refresh(e, t, r, a) {
    let s = r !== this._progressItemId || t !== this._maxAmount;
    this._maxAmount = t;
    this._currentAmount = e;
    this._startProgressWidth = this._currentProgressWidth;
    this._progressItemId = r;
    this._scoreAtStartOfLevel = a;
    if (s) {
      this._currentProgressWidth = this.getProgressWidth(this._currentAmount);
    }
    this._update = true;
    this.updateView();
  }
  set visible(e) {
    let t = this._window.findChildByName("progress_bar_cont");
    if (t != null) {
      t.visible = e;
    }
  }
  updateView(e = 0) {
    if (!this._update || this._questEngine == null) return;
    let t = this._window.findChildByName("bar_a_bkg");
    let r = this._window.findChildByName("bar_a_c");
    let a = this._window.findChildByName("bar_a_r");
    let s = this._window.findChildByName("bar_l");
    let o = this._window.findChildByName("bar_c");
    let d = this._window.findChildByName("bar_r");
    if (t == null || r == null || a == null || s == null || o == null || d == null) return;
    s.visible = this._hasFrame;
    o.visible = this._hasFrame;
    d.visible = this._hasFrame;
    if (this._hasFrame) {
      o.width = this._progressBarWidth;
      d.x = this._progressBarWidth + r.x;
    }
    let c = this.getProgressWidth(this._currentAmount);
    if (this._currentProgressWidth !== c) {
      let _ = e / 32;
      let u = c - this._currentProgressWidth;
      let p = Math.max(1, _ * Math.round(Math.sqrt(Math.abs(u))));
      if (this._currentProgressWidth < c) {
        this._currentProgressWidth = Math.min(c, this._currentProgressWidth + p);
      } else {
        this._currentProgressWidth = Math.max(c, this._currentProgressWidth - p);
      }
    }
    let f = this._currentProgressWidth >= 0;
    t.visible = f;
    r.visible = f;
    a.visible = f;
    if (f) {
      let _ = c - this._startProgressWidth;
      r.blend = _ === 0 ? 1 : 1 - (c - this._currentProgressWidth) / _;
      r.width = this._currentProgressWidth;
      a.x = this._currentProgressWidth + r.x;
      t.width = a.right - r.left;
    }
    this._update = this._currentProgressWidth !== c;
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
    l.x = ProgressBar.PROGRESS_TEXT_X_OFFSET + r.x + (this._progressBarWidth - l.width) / 2;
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
