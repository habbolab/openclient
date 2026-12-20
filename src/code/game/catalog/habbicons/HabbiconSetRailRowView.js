var HabbiconSetRailRowView = class HabbiconSetRailRowView {
  constructor(template, selectCallback) {
    this._selectCallback = selectCallback;
    this._window = template.clone();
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
  initialize(habbiconSetModel) {
    this._set = habbiconSetModel;
    this._window.visible = true;
    this.setRowTitle.text = habbiconSetModel.title;
    this.updateIcon();
    this.refreshProgress(false);
    this._active = false;
    this._hovered = false;
    this.updateLook();
  }
  setActive(active) {
    this._active = active;
    this.updateLook();
  }
  refreshProgress(animate) {
    this._progressView.setRatio(this._set.progressRatio, animate);
    this.setRowProgressText.text = this._set.completed + " / " + this._set.total;
  }
  update(deltaTime) {
    this._progressView.update(deltaTime);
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
    let setIcon = this.setIcon;
    if (setIcon == null) return;
    this.clearIcon();
    let previewBitmap =
      this._set.habbicons?.length > 0
        ? HabbiconAssetManager.getPreviewBitmap(this._set.habbicons[0].habbiconId, false)
        : null;
    if (previewBitmap != null) {
      setIcon.disposesBitmap = true;
      setIcon.bitmap = previewBitmap.clone();
      setIcon.visible = true;
      setIcon.invalidate();
    } else {
      setIcon.visible = false;
    }
  }
  clearIcon() {
    let setIcon = this.setIcon;
    if (setIcon != null && setIcon.bitmap != null) {
      setIcon.bitmap.dispose();
      setIcon.bitmap = null;
      setIcon.invalidate();
    }
  }
  updateLook() {
    let background = this._active
      ? HabbiconSetRailRowView.BACKGROUND_ACTIVE
      : this._hovered
        ? HabbiconSetRailRowView.BACKGROUND_HOVER
        : HabbiconSetRailRowView.BACKGROUND_IDLE;
    let border =
      this._active || this._hovered ? HabbiconSetRailRowView.BORDER_ACTIVE : HabbiconSetRailRowView.BORDER_IDLE;
    this.setRowBackground.color = (4278190080 | background) >>> 0;
    this._window.color = (4278190080 | border) >>> 0;
  }
  onClicked = __name((event) => {
    if (this._selectCallback != null && this._set != null) {
      this._selectCallback(this._set);
    }
  }, "onClicked");
  onWindowOver = __name((event) => {
    this._hovered = true;
    this.updateLook();
  }, "onWindowOver");
  onWindowOut = __name((event) => {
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
