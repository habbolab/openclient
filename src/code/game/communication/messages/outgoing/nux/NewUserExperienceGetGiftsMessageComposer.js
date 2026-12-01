var NewUserExperienceGetGiftsMessageComposer = class {
  static {
    __name(this, "NewUserExperienceGetGiftsMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e.length * 3);
    for (let t of e) {
      this._array.push(t.dayIndex);
      this._array.push(t.stepIndex);
      this._array.push(t.giftIndex);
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
