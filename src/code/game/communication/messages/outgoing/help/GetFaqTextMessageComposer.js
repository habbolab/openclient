var GetFaqTextMessageComposer = class {
  static {
    __name(this, "GetFaqTextMessageComposer");
  }
  _questionId;
  constructor(e) {
    this._questionId = e;
  }
  getMessageArray() {
    return [this._questionId];
  }
  dispose() {}
};
