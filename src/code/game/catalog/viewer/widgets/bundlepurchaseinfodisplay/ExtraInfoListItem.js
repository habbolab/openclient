var ExtraInfoListItem = class ExtraInfoListItem {
  constructor(e, t, r, a = ExtraInfoListItem.ALIGN_TOP, s = false) {
    this._widget = e;
    this._id = t;
    this._data = r;
    this._alignment = a;
    this._alwaysOnTop = s;
  }
  static {
    __name(this, "ExtraInfoListItem");
  }
  static ALIGN_TOP = 0;
  static ALIGN_BOTTOM = 1;
  static ALIGN_OVERLAY = 2;
  _disposed = false;
  _creationSeconds = 0;
  _removalSeconds = 0;
  _isItemRemoved = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._widget = null;
    this._disposed = true;
  }
  get id() {
    return this._id;
  }
  set id(e) {
    this._id = e;
  }
  get data() {
    return this._data;
  }
  set data(e) {
    this._data = e;
  }
  get alignment() {
    return this._alignment;
  }
  get alwaysOnTop() {
    return this._alwaysOnTop;
  }
  get creationSeconds() {
    return this._creationSeconds;
  }
  set creationSeconds(e) {
    this._creationSeconds = e;
  }
  get isItemRemoved() {
    return this._isItemRemoved;
  }
  get removalSeconds() {
    return this._removalSeconds;
  }
  set removalSeconds(e) {
    this._removalSeconds = e;
    this._isItemRemoved = true;
  }
  getRenderedWindow() {
    return null;
  }
};
