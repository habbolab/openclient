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
  parse(e) {
    this._userId = e.readInteger();
    this._value = e.readString();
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
