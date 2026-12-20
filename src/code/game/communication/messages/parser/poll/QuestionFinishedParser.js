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
      let answer = wrapper.readString();
      let answerCount = wrapper.readInteger();
      this._answerCounts.add(answer, answerCount);
    }
    return true;
  }
};
