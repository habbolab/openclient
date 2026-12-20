var NewUserExperienceNotCompleteEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewUserExperienceNotCompleteEvent");
  }
  constructor(callback) {
    super(callback, NewUserExperienceNotCompleteParser);
  }
  getParser() {
    return this._parser;
  }
};
