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
  updateRotation(rotationPosition) {
    this.updatePointAndFocus(rotationPosition);
    if (this._window == null) return;
    this._window.x = this._point.x * 216 - 80 + 42;
    this._window.y = this._point.y * 73 - 113;
    let widget = this._window.widget;
    if (widget == null) return;
    let blend = this._point.y;
    if ((this._view?.totalElements ?? 0) <= 4) {
      blend = Math.max(0.25, blend);
    } else {
      if (blend < 0.05) {
        blend = 0;
      }
    }
    blend = Math.min(blend, 1);
    if (
      Math.abs(widget.blend - blend) > SpecialItemElementView.BLEND_BUFFERING ||
      (blend === 0 && widget.blend !== 0) ||
      (blend === 1 && widget.blend !== 1)
    ) {
      widget.blend = blend;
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
  updatePointAndFocus(rotationPosition) {
    let totalElements = this._view?.totalElements ?? 0;
    let offset = this._item.index - rotationPosition;
    let offsetPlusTotal = offset + totalElements;
    let offsetMinusTotal = offset - totalElements;
    if (Math.abs(offsetPlusTotal) < Math.abs(offset)) {
      offset = offsetPlusTotal;
    } else {
      if (Math.abs(offsetMinusTotal) < Math.abs(offset)) {
        offset = offsetMinusTotal;
      }
    }
    this._focusValue = Math.abs(offset) < 0.5 ? 1 - Math.abs(offset) * 2 : 0;
    let angleDegrees = 180 + 90 * offset;
    angleDegrees = Math.min(Math.max(angleDegrees, 0), 360);
    let angleRadians = (angleDegrees * Math.PI) / 180;
    this._point.x = 0.5 - 0.5 * Math.sin(angleRadians);
    this._point.y = 0.5 - 0.5 * Math.cos(angleRadians);
  }
};
