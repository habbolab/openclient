var GoToBreedingNestFailureEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GoToBreedingNestFailureEvent");
  }
  constructor(callback) {
    super(callback, GoToBreedingNestFailureParser);
  }
  getParser() {
    return this._parser;
  }
};
