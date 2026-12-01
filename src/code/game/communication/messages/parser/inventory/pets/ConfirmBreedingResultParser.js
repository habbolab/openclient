var ConfirmBreedingResultParser = class {
  static {
    __name(this, "ConfirmBreedingResultParser");
  }
  _breedingNestStuffId = 0;
  _result = 0;
  flush() {
    this._breedingNestStuffId = 0;
    this._result = 0;
    return true;
  }
  parse(e) {
    this._breedingNestStuffId = e.readInteger();
    this._result = e.readInteger();
    return true;
  }
  get breedingNestStuffId() {
    return this._breedingNestStuffId;
  }
  get result() {
    return this._result;
  }
};
