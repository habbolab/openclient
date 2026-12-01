var HabbiconSetRailRowView = class HabbiconSetRailRowView {
  constructor(e, t) {
    this._selectCallback = t;
    this._window = e.clone();
    this._progressView = new HabbiconProgressBarView(this.setRowProgressBar);
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClicked);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowOut);
  }
  static {
    __name(this, "HabbiconSetRailRowView");
  }
  static BACKGROUND_IDLE = 16313302;
  static BACKGROUND_HOVER = 16773830;
  static BACKGROUND_ACTIVE = 15781766;
  static BORDER_IDLE = 15920341;
  static BORDER_ACTIVE = 16777215;
  _window;
  _set = null;
  _progressView;
  _active = false;
  _hovered = false;
  _disposed = false;
  initialize(e) {
    this._set = e;
    this._window.visible = true;
    this.setRowTitle.text = e.title;
    this.updateIcon();
    this.refreshProgress(false);
    this._active = false;
    this._hovered = false;
    this.updateLook();
  }
  setActive(e) {
    this._active = e;
    this.updateLook();
  }
  refreshProgress(e) {
    this._progressView.setRatio(this._set.progressRatio, e);
    this.setRowProgressText.text = this._set.completed + " / " + this._set.total;
  }
  update(e) {
    this._progressView.update(e);
  }
  dispose() {
    if (!this._disposed) {
      if (this._window.parent != null) {
        this._window.parent.removeChild(this._window);
      }
      this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClicked);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onWindowOver);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onWindowOut);
      this.clearIcon();
      if (this._progressView != null) {
        this._progressView.dispose();
        this._progressView = null;
      }
      this._window.dispose();
      this._window = null;
      this._set = null;
      this._selectCallback = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get set() {
    return this._set;
  }
  updateIcon() {
    let e = this.setIcon;
    if (e == null) return;
    this.clearIcon();
    let t =
      this._set.habbicons?.length > 0
        ? HabbiconAssetManager.getPreviewBitmap(this._set.habbicons[0].habbiconId, false)
        : null;
    if (t != null) {
      e.disposesBitmap = true;
      e.bitmap = t.clone();
      e.visible = true;
      e.invalidate();
    } else {
      e.visible = false;
    }
  }
  clearIcon() {
    let e = this.setIcon;
    if (e != null && e.bitmap != null) {
      e.bitmap.dispose();
      e.bitmap = null;
      e.invalidate();
    }
  }
  updateLook() {
    let e = this._active
      ? HabbiconSetRailRowView.BACKGROUND_ACTIVE
      : this._hovered
        ? HabbiconSetRailRowView.BACKGROUND_HOVER
        : HabbiconSetRailRowView.BACKGROUND_IDLE;
    let t = this._active || this._hovered ? HabbiconSetRailRowView.BORDER_ACTIVE : HabbiconSetRailRowView.BORDER_IDLE;
    this.setRowBackground.color = (4278190080 | e) >>> 0;
    this._window.color = (4278190080 | t) >>> 0;
  }
  onClicked = __name((e) => {
    if (this._selectCallback != null && this._set != null) {
      this._selectCallback(this._set);
    }
  }, "onClicked");
  onWindowOver = __name((e) => {
    this._hovered = true;
    this.updateLook();
  }, "onWindowOver");
  onWindowOut = __name((e) => {
    this._hovered = false;
    this.updateLook();
  }, "onWindowOut");
  get setRowTitle() {
    return this._window.findChildByName("set_row_title");
  }
  get setRowProgressBar() {
    return this._window.findChildByName("set_row_progress_bar");
  }
  get setRowProgressText() {
    return this._window.findChildByName("set_row_progress_text");
  }
  get setRowBackground() {
    return this._window.findChildByName("set_row_background");
  }
  get setIcon() {
    return this._window.findChildByName("set_icon");
  }
};
