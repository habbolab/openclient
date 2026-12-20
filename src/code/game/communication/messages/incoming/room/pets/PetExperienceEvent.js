var PetExperienceEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetExperienceEvent");
  }
  constructor(callback) {
    super(callback, PetExperienceParser);
  }
  getParser() {
    return this._parser;
  }
};
