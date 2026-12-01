var SetMannequinNameComposer = class {
  static {
    __name(this, "SetMannequinNameComposer");
  }
  constructor(e, t) {
    this._furniId = e;
    this._name = t;
  }
  getMessageArray() {
    return [this._furniId, this._name];
  }
  dispose() {}
};
