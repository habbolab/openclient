var AvatarExpressionMessageComposer = class {
  static {
    __name(this, "AvatarExpressionMessageComposer");
  }
  _typeCode;
  constructor(e) {
    this._typeCode = e;
  }
  getMessageArray() {
    return [this._typeCode];
  }
  dispose() {
    this._typeCode = 0;
  }
};
