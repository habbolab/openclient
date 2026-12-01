var ChangePostureMessageComposer = class {
  static {
    __name(this, "ChangePostureMessageComposer");
  }
  constructor(e) {
    this._posture = e;
  }
  getMessageArray() {
    return [this._posture];
  }
  dispose() {}
};
