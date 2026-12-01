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
  parse(e) {
    this._quizCode = e.readString();
    this._questionIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._questionIds.push(e.readInteger());
    return true;
  }
  get quizCode() {
    return this._quizCode;
  }
  get questionIds() {
    return this._questionIds;
  }
};
