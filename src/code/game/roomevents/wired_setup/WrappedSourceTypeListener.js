var WrappedSourceTypeListener = class {
  constructor(e, t) {
    this._element = e;
    this._id = t;
  }
  static {
    __name(this, "WrappedSourceTypeListener");
  }
  set sourceType(e) {
    this._element.roomEvents.wiredCtrl.setMergedSourceType(this._id, e);
  }
};
