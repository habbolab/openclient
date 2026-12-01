var QuizResultsMessageParser = class {
  static {
    __name(this, "QuizResultsMessageParser");
  }
  _quizCode = null;
  _questionIdsForWrongAnswers = null;
  flush() {
    this._quizCode = null;
    this._questionIdsForWrongAnswers = null;
    return true;
  }
  parse(e) {
    this._quizCode = e.readString();
    this._questionIdsForWrongAnswers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._questionIdsForWrongAnswers.push(e.readInteger());
    return true;
  }
  get quizCode() {
    return this._quizCode;
  }
  get questionIdsForWrongAnswers() {
    return this._questionIdsForWrongAnswers;
  }
};
