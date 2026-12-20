var SpecialItemPageButtonView = class {
  static {
    __name(this, "SpecialItemPageButtonView");
  }
  _view;
  _window;
  _index;
  _isSelected = false;
  _disposed = false;
  constructor(view, index) {
    this._view = view;
    this._index = index;
    this._window = view.pageTemplate?.clone();
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this.selected = false;
  }
  set selected(isSelected) {
    this._isSelected = isSelected;
    if (this.pageImage != null) {
      this.pageImage.assetUri = `progress_disk_etched_${this._isSelected ? "on" : "off"}`;
    }
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
      this._window?.dispose();
      this._window = null;
      this._view = null;
      this._disposed = true;
    }
  }
  get pageImage() {
    return this._window?.findChildByName("page_image");
  }
  onClick = __name((event) => {
    this._view?.navigateTo(this._index);
  }, "onClick");
};
