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
  constructor(object, index) {
    this._object = object;
    this._i_ = index;
  }
  set index(index) {
    this._i_ = index;
    this._view?.indexUpdated();
  }
  update(object) {
    if (this._object == null) {
      this._object = object;
      return;
    }
    if (!object.isUpdated(this._object)) {
      this._object = object;
      return;
    }
    let previousObject = this._object;
    this._object = object;
    this._view?.objectUpdated(previousObject, object);
  }
  set hasFocus(hasFocus) {
    this._hasFocus = hasFocus;
  }
  set selected(selected) {
    this._selected = selected;
    this._view?.selectedUpdated();
  }
  set hovered(hovered) {
    this._hovered = hovered;
    this._view?.hovereddUpdated();
  }
  set view(view) {
    this._view = view;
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
