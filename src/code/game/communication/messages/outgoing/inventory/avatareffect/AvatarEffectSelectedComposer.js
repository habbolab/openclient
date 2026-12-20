var AvatarEffectSelectedComposer = class {
  static {
    __name(this, "AvatarEffectSelectedComposer");
  }
  constructor(type) {
    this._type = type;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {}
};
