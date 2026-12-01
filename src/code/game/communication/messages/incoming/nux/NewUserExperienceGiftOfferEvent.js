var NewUserExperienceGiftOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewUserExperienceGiftOfferEvent");
  }
  constructor(e) {
    super(e, NewUserExperienceGiftOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
