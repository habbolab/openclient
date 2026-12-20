var ExtraInfoListItem = class ExtraInfoListItem {
  constructor(widget, itemId, data, alignment = ExtraInfoListItem.ALIGN_TOP, alwaysOnTop = false) {
    this._widget = widget;
    this._id = itemId;
    this._data = data;
    this._alignment = alignment;
    this._alwaysOnTop = alwaysOnTop;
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
  set id(itemId) {
    this._id = itemId;
  }
  get data() {
    return this._data;
  }
  set data(data) {
    this._data = data;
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
  set creationSeconds(creationSeconds) {
    this._creationSeconds = creationSeconds;
  }
  get isItemRemoved() {
    return this._isItemRemoved;
  }
  get removalSeconds() {
    return this._removalSeconds;
  }
  set removalSeconds(removalSeconds) {
    this._removalSeconds = removalSeconds;
    this._isItemRemoved = true;
  }
  getRenderedWindow() {
    return null;
  }
};
