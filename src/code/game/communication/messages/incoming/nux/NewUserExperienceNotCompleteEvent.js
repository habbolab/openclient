var NewUserExperienceNotCompleteEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewUserExperienceNotCompleteEvent");
  }
  constructor(e) {
    super(e, NewUserExperienceNotCompleteParser);
  }
  getParser() {
    return this._parser;
  }
};
