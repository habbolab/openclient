var QuizDataMessageParser = class {
  static {
    __name(this, "QuizDataMessageParser");
  }
  _quizCode = null;
  _questionIds = null;
  flush() {
    this._quizCode = null;
    this._questionIds = null;
    return true;
  }
  parse(wrapper) {
    this._quizCode = wrapper.readString();
    this._questionIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._questionIds.push(wrapper.readInteger());
    return true;
  }
  get quizCode() {
    return this._quizCode;
  }
  get questionIds() {
    return this._questionIds;
  }
};
