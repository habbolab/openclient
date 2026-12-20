var ChangePostureMessageComposer = class {
  static {
    __name(this, "ChangePostureMessageComposer");
  }
  constructor(posture) {
    this._posture = posture;
  }
  getMessageArray() {
    return [this._posture];
  }
  dispose() {}
};
