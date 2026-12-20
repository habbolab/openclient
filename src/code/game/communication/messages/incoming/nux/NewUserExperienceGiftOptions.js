var NewUserExperienceGiftOptions = class {
  static {
    __name(this, "NewUserExperienceGiftOptions");
  }
  _dayIndex;
  _stepIndex;
  _options;
  constructor(wrapper) {
    this._dayIndex = wrapper.readInteger();
    this._stepIndex = wrapper.readInteger();
    this._options = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._options.push(new NewUserExperienceGift(wrapper));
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
