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
  parse(wrapper) {
    this._quizCode = wrapper.readString();
    this._questionIdsForWrongAnswers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._questionIdsForWrongAnswers.push(wrapper.readInteger());
    return true;
  }
  get quizCode() {
    return this._quizCode;
  }
  get questionIdsForWrongAnswers() {
    return this._questionIdsForWrongAnswers;
  }
};
