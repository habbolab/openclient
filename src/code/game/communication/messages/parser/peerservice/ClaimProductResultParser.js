var ClaimProductResultParser = class {
  static {
    __name(this, "ClaimProductResultParser");
  }
  _claimId = null;
  _result = 0;
  get claimId() {
    return this._claimId;
  }
  get result() {
    return this._result;
  }
  flush() {
    this._claimId = null;
    this._result = 0;
    return true;
  }
  parse(wrapper) {
    this._claimId = wrapper.readString();
    this._result = wrapper.readInteger();
    return true;
  }
};
