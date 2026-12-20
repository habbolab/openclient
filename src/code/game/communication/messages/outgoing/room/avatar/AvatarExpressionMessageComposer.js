var AvatarExpressionMessageComposer = class {
  static {
    __name(this, "AvatarExpressionMessageComposer");
  }
  _typeCode;
  constructor(typeCode) {
    this._typeCode = typeCode;
  }
  getMessageArray() {
    return [this._typeCode];
  }
  dispose() {
    this._typeCode = 0;
  }
};
