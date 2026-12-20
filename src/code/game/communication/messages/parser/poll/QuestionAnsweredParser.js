var QuestionAnsweredParser = class {
  static {
    __name(this, "QuestionAnsweredParser");
  }
  _userId = -1;
  _value = "";
  _answerCounts = null;
  get userId() {
    return this._userId;
  }
  get value() {
    return this._value;
  }
  get answerCounts() {
    return this._answerCounts;
  }
  flush() {
    this._userId = -1;
    this._value = "";
    this._answerCounts = null;
    return false;
  }
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    this._value = wrapper.readString();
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
