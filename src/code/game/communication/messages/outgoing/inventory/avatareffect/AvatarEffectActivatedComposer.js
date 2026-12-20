var AvatarEffectActivatedComposer = class {
  static {
    __name(this, "AvatarEffectActivatedComposer");
  }
  constructor(type) {
    this._type = type;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {}
};
