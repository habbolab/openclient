var QuestionParser = class {
  static {
    __name(this, "QuestionParser");
  }
  _pollType = null;
  _pollId = -1;
  _questionId = -1;
  _duration = -1;
  _question = null;
  get pollType() {
    return this._pollType;
  }
  get pollId() {
    return this._pollId;
  }
  get questionId() {
    return this._questionId;
  }
  get duration() {
    return this._duration;
  }
  get question() {
    return this._question;
  }
  flush() {
    this._pollType = null;
    this._pollId = -1;
    this._questionId = -1;
    this._duration = -1;
    this._question = null;
    return true;
  }
  parse(wrapper) {
    this._pollType = wrapper.readString();
    this._pollId = wrapper.readInteger();
    this._questionId = wrapper.readInteger();
    this._duration = wrapper.readInteger();
    this._question = new Map();
    this._question.set("id", wrapper.readInteger());
    this._question.set("number", wrapper.readInteger());
    this._question.set("type", wrapper.readInteger());
    this._question.set("content", wrapper.readString());
    let t = this._question.get("type");
    if (t === 1 || t === 2) {
      this._question.set("selection_min", wrapper.readInteger());
      let r = wrapper.readInteger();
      let a = [];
      let s = [];
      this._question.set("selections", a);
      this._question.set("selection_values", s);
      this._question.set("selection_count", r);
      this._question.set("selection_max", r);
      for (let i = 0; i < r; i++) {
        s.push(wrapper.readString());
        a.push(wrapper.readString());
      }
    }
    return true;
  }
};
