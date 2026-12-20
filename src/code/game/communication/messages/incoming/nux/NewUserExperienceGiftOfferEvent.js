var NewUserExperienceGiftOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewUserExperienceGiftOfferEvent");
  }
  constructor(callback) {
    super(callback, NewUserExperienceGiftOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
