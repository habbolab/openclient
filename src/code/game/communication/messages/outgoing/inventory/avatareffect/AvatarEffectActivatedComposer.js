var AvatarEffectActivatedComposer = class {
  static {
    __name(this, "AvatarEffectActivatedComposer");
  }
  constructor(e) {
    this._type = e;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {}
};
