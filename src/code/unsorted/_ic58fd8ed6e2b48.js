var _ic58fd8ed6e2b48 = class {
  constructor(e, t) {
    this._element = e;
    this._id = t;
  }
  static {
    __name(this, "_ic58fd8ed6e2b48");
  }
  set sourceType(e) {
    this._element.roomEvents.wiredCtrl.setMergedSourceType(this._id, e);
  }
};
