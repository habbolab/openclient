var GoToBreedingNestFailureParser = class {
  static {
    __name(this, "GoToBreedingNestFailureParser");
  }
  static PET_TOO_TIRED_TO_BREED = 6;
  _reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    return true;
  }
  get reason() {
    return this._reason;
  }
};
