var TableRowModel = class {
  static {
    __name(this, "TableRowModel");
  }
  _disposed = false;
  _object;
  _i_;
  _selected = false;
  _hovered = false;
  _hasFocus = false;
  _view = null;
  constructor(e, t) {
    this._object = e;
    this._i_ = t;
  }
  set index(e) {
    this._i_ = e;
    this._view?.indexUpdated();
  }
  update(e) {
    if (this._object == null) {
      this._object = e;
      return;
    }
    if (!e.isUpdated(this._object)) {
      this._object = e;
      return;
    }
    let t = this._object;
    this._object = e;
    this._view?.objectUpdated(t, e);
  }
  set hasFocus(e) {
    this._hasFocus = e;
  }
  set selected(e) {
    this._selected = e;
    this._view?.selectedUpdated();
  }
  set hovered(e) {
    this._hovered = e;
    this._view?.hovereddUpdated();
  }
  set view(e) {
    this._view = e;
  }
  get object() {
    return this._object;
  }
  get i() {
    return this._i_;
  }
  get selected() {
    return this._selected;
  }
  get hovered() {
    return this._hovered;
  }
  get hasFocus() {
    return this._hasFocus;
  }
  get view() {
    return this._view;
  }
  dispose() {
    if (!this._disposed) {
      this._object = null;
      this._i_ = 0;
      this._selected = false;
      this._hovered = false;
      this._hasFocus = false;
      if (this._view != null) {
        this._view.dispose();
        this._view = null;
      }
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
