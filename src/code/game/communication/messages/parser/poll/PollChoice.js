var PollChoice = class {
  static {
    __name(this, "PollChoice");
  }
  _value;
  _choiceText;
  _choiceType;
  constructor(e, t, r) {
    this._value = e;
    this._choiceText = t;
    this._choiceType = r;
  }
  get value() {
    return this._value;
  }
  set value(e) {
    this._value = e;
  }
  get choiceText() {
    return this._choiceText;
  }
  set choiceText(e) {
    this._choiceText = e;
  }
  get choiceType() {
    return this._choiceType;
  }
  set choiceType(e) {
    this._choiceType = e;
  }
};
