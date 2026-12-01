var GoToBreedingNestFailureParser = class {
  static {
    __name(this, "GoToBreedingNestFailureParser");
  }
  static PET_TOO_TIRED_TO_BREED = 6;
  _reason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._reason = e.readInteger();
    return true;
  }
  get reason() {
    return this._reason;
  }
};
