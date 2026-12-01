var PetExperienceEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetExperienceEvent");
  }
  constructor(e) {
    super(e, PetExperienceParser);
  }
  getParser() {
    return this._parser;
  }
};
