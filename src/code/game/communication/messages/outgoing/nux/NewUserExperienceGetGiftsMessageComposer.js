var NewUserExperienceGetGiftsMessageComposer = class {
  static {
    __name(this, "NewUserExperienceGetGiftsMessageComposer");
  }
  _array = [];
  constructor(gifts) {
    this._array.push(gifts.length * 3);
    for (let gift of gifts) {
      this._array.push(gift.dayIndex);
      this._array.push(gift.stepIndex);
      this._array.push(gift.giftIndex);
    }
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
