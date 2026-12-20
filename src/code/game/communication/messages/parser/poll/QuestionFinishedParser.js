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
  parse(wrapper) {
    this._questionId = wrapper.readInteger();
    this._answerCounts = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readString();
      let s = wrapper.readInteger();
      this._answerCounts.add(a, s);
    }
    return true;
  }
};
