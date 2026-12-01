var GoToBreedingNestFailureEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GoToBreedingNestFailureEvent");
  }
  constructor(e) {
    super(e, GoToBreedingNestFailureParser);
  }
  getParser() {
    return this._parser;
  }
};
