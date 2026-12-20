var SetMannequinNameComposer = class {
  static {
    __name(this, "SetMannequinNameComposer");
  }
  constructor(furniId, name) {
    this._furniId = furniId;
    this._name = name;
  }
  getMessageArray() {
    return [this._furniId, this._name];
  }
  dispose() {}
};
