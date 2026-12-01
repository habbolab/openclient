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
  parseResultData(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readString();
    let s = e.readInteger();
    let o = e.readString();
    let d = e.readInteger();
    let c = e.readBoolean();
    return new PetBreedingResultData(t, r, a, s, o, d, c);
  }
  parse(e) {
    this._resultData = this.parseResultData(e);
    this._otherResultData = this.parseResultData(e);
    return true;
  }
};
