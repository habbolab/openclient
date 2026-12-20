var PetBreedingResultMessageParser = class {
  static {
    __name(this, "PetBreedingResultMessageParser");
  }
  _resultData = null;
  _otherResultData = null;
  get resultData() {
    return this._resultData;
  }
  get otherResultData() {
    return this._otherResultData;
  }
  flush() {
    return true;
  }
  parseResultData(wrapper) {
    let stuffId = wrapper.readInteger();
    let classId = wrapper.readInteger();
    let productCode = wrapper.readString();
    let userId = wrapper.readInteger();
    let userName = wrapper.readString();
    let rarityLevel = wrapper.readInteger();
    let hasMutation = wrapper.readBoolean();
    return new PetBreedingResultData(stuffId, classId, productCode, userId, userName, rarityLevel, hasMutation);
  }
  parse(wrapper) {
    this._resultData = this.parseResultData(wrapper);
    this._otherResultData = this.parseResultData(wrapper);
    return true;
  }
};
