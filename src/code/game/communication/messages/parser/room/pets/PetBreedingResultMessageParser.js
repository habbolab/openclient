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
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    let s = wrapper.readInteger();
    let o = wrapper.readString();
    let d = wrapper.readInteger();
    let c = wrapper.readBoolean();
    return new PetBreedingResultData(t, r, a, s, o, d, c);
  }
  parse(wrapper) {
    this._resultData = this.parseResultData(wrapper);
    this._otherResultData = this.parseResultData(wrapper);
    return true;
  }
};
