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
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._giftOptions = [];
    for (let i = 0; i < count; i++) this._giftOptions.push(new NewUserExperienceGiftOptions(wrapper));
    return true;
  }
};
