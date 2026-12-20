var FaqTextMessageParser = class {
  static {
    __name(this, "FaqTextMessageParser");
  }
  _questionId = -1;
  _answerText = null;
  flush() {
    this._questionId = -1;
    this._answerText = null;
    return true;
  }
  parse(wrapper) {
    this._questionId = wrapper.readInteger();
    this._answerText = wrapper.readString();
    return true;
  }
  get questionId() {
    return this._questionId;
  }
  get answerText() {
    return this._answerText;
  }
};
