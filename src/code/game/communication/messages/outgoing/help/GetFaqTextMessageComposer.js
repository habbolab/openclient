var GetFaqTextMessageComposer = class {
  static {
    __name(this, "GetFaqTextMessageComposer");
  }
  _questionId;
  constructor(questionId) {
    this._questionId = questionId;
  }
  getMessageArray() {
    return [this._questionId];
  }
  dispose() {}
};
