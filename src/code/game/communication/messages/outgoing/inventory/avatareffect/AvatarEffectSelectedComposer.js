var AvatarEffectSelectedComposer = class {
  static {
    __name(this, "AvatarEffectSelectedComposer");
  }
  constructor(e) {
    this._type = e;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {}
};
