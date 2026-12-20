var WrappedSourceTypeListener = class {
  constructor(element, t) {
    this._element = element;
    this._id = t;
  }
  static {
    __name(this, "WrappedSourceTypeListener");
  }
  set sourceType(e) {
    this._element.roomEvents.wiredCtrl.setMergedSourceType(this._id, e);
  }
};
