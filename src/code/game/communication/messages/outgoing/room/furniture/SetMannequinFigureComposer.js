var SetMannequinFigureComposer = class {
  static {
    __name(this, "SetMannequinFigureComposer");
  }
  constructor(furniId) {
    this._furniId = furniId;
  }
  getMessageArray() {
    return [this._furniId];
  }
  dispose() {}
};
