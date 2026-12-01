var SetMannequinFigureComposer = class {
  static {
    __name(this, "SetMannequinFigureComposer");
  }
  constructor(e) {
    this._furniId = e;
  }
  getMessageArray() {
    return [this._furniId];
  }
  dispose() {}
};
