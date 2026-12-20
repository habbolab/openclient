var SpecialItemElementView = class SpecialItemElementView {
  static {
    __name(this, "SpecialItemElementView");
  }
  static BLEND_BUFFERING = 0.05;
  _view;
  _window;
  _item;
  _focusValue = 0;
  _point = new FlashPoint();
  _disposed = false;
  constructor(view, item) {
    this._view = view;
    this._item = item;
    this._window = view.productDisplayTemplate?.clone();
    let widget = this._window?.widget;
    if (widget != null) {
      widget.productInfo = item;
      widget.pivot = PivotPoint.BOTTOM_CENTER;
    }
  }
  get focusValue() {
    return this._focusValue;
  }
  get item() {
    return this._item;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  updateRotation(e) {
    this.updatePointAndFocus(e);
    if (this._window == null) return;
    this._window.x = this._point.x * 216 - 80 + 42;
    this._window.y = this._point.y * 73 - 113;
    let widget = this._window.widget;
    if (widget == null) return;
    let r = this._point.y;
    if ((this._view?.totalElements ?? 0) <= 4) {
      r = Math.max(0.25, r);
    } else {
      if (r < 0.05) {
        r = 0;
      }
    }
    r = Math.min(r, 1);
    if (
      Math.abs(widget.blend - r) > SpecialItemElementView.BLEND_BUFFERING ||
      (r === 0 && widget.blend !== 0) ||
      (r === 1 && widget.blend !== 1)
    ) {
      widget.blend = r;
    }
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._view = null;
      this._disposed = true;
    }
  }
  updatePointAndFocus(e) {
    let totalElements = this._view?.totalElements ?? 0;
    let r = this._item.index - e;
    let a = r + totalElements;
    let s = r - totalElements;
    if (Math.abs(a) < Math.abs(r)) {
      r = a;
    } else {
      if (Math.abs(s) < Math.abs(r)) {
        r = s;
      }
    }
    this._focusValue = Math.abs(r) < 0.5 ? 1 - Math.abs(r) * 2 : 0;
    let o = 180 + 90 * r;
    o = Math.min(Math.max(o, 0), 360);
    let d = (o * Math.PI) / 180;
    this._point.x = 0.5 - 0.5 * Math.sin(d);
    this._point.y = 0.5 - 0.5 * Math.cos(d);
  }
};
