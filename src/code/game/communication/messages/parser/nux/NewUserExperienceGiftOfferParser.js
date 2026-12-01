var NewUserExperienceGiftOfferParser = class {
  static {
    __name(this, "NewUserExperienceGiftOfferParser");
  }
  _giftOptions = [];
  get giftOptions() {
    return this._giftOptions;
  }
  flush() {
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    this._giftOptions = [];
    for (let r = 0; r < t; r++) this._giftOptions.push(new NewUserExperienceGiftOptions(e));
    return true;
  }
};
