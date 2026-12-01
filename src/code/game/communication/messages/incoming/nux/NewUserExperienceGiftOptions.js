var NewUserExperienceGiftOptions = class {
  static {
    __name(this, "NewUserExperienceGiftOptions");
  }
  _dayIndex;
  _stepIndex;
  _options;
  constructor(e) {
    this._dayIndex = e.readInteger();
    this._stepIndex = e.readInteger();
    this._options = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._options.push(new NewUserExperienceGift(e));
  }
  get dayIndex() {
    return this._dayIndex;
  }
  get stepIndex() {
    return this._stepIndex;
  }
  get options() {
    return this._options;
  }
};
