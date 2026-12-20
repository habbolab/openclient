var ObjectMouseData = class {
  static {
    __name(this, "ObjectMouseData");
  }
  _objectId = "";
  _spriteTag = "";
  get objectId() {
    return this._objectId;
  }
  set objectId(objectId) {
    this._objectId = objectId;
  }
  get spriteTag() {
    return this._spriteTag;
  }
  set spriteTag(spriteTag) {
    this._spriteTag = spriteTag;
  }
};
