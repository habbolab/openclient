var PollChoice = class {
  static {
    __name(this, "PollChoice");
  }
  _value;
  _choiceText;
  _choiceType;
  constructor(value, choiceText, choiceType) {
    this._value = value;
    this._choiceText = choiceText;
    this._choiceType = choiceType;
  }
  get value() {
    return this._value;
  }
  set value(value) {
    this._value = value;
  }
  get choiceText() {
    return this._choiceText;
  }
  set choiceText(choiceText) {
    this._choiceText = choiceText;
  }
  get choiceType() {
    return this._choiceType;
  }
  set choiceType(choiceType) {
    this._choiceType = choiceType;
  }
};
