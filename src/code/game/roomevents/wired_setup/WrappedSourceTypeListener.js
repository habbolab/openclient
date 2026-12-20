var WrappedSourceTypeListener = class {
  constructor(element, sourceId) {
    this._element = element;
    this._id = sourceId;
  }
  static {
    __name(this, "WrappedSourceTypeListener");
  }
  set sourceType(sourceType) {
    this._element.roomEvents.wiredCtrl.setMergedSourceType(this._id, sourceType);
  }
};
