var QuestionFinishedParser = class {
  static {
    __name(this, "QuestionFinishedParser");
  }
  _questionId = -1;
  _answerCounts = null;
  get questionId() {
    return this._questionId;
  }
  get answerCounts() {
    return this._answerCounts;
  }
  flush() {
    this._questionId = -1;
    this._answerCounts = null;
    return false;
  }
  parse(e) {
    this._questionId = e.readInteger();
    this._answerCounts = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readInteger();
      this._answerCounts.add(a, s);
    }
    return true;
  }
};
