var NewUserExperienceGetGiftsSelection = class {
  static {
    __name(this, "NewUserExperienceGetGiftsSelection");
  }
  _dayIndex;
  _stepIndex;
  _giftIndex;
  constructor(dayIndex, stepIndex, giftIndex) {
    this._dayIndex = dayIndex;
    this._stepIndex = stepIndex;
    this._giftIndex = giftIndex;
  }
  get dayIndex() {
    return this._dayIndex;
  }
  get stepIndex() {
    return this._stepIndex;
  }
  get giftIndex() {
    return this._giftIndex;
  }
};
