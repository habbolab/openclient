var RecyclerFinishedMessageParser = class {
  static {
    __name(this, "RecyclerFinishedMessageParser");
  }
  _recyclerFinishedStatus = -1;
  _prizeId = 0;
  get recyclerFinishedStatus() {
    return this._recyclerFinishedStatus;
  }
  get prizeId() {
    return this._prizeId;
  }
  flush() {
    this._recyclerFinishedStatus = -1;
    this._prizeId = 0;
    return true;
  }
  parse(wrapper) {
    this._recyclerFinishedStatus = wrapper.readInteger();
    this._prizeId = wrapper.readInteger();
    return true;
  }
};
