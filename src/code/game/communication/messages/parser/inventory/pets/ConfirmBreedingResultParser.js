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
  parse(wrapper) {
    this._breedingNestStuffId = wrapper.readInteger();
    this._result = wrapper.readInteger();
    return true;
  }
  get breedingNestStuffId() {
    return this._breedingNestStuffId;
  }
  get result() {
    return this._result;
  }
};
