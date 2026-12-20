var RecyclerPrizesMessageParser = class {
  static {
    __name(this, "RecyclerPrizesMessageParser");
  }
  _prizeLevels = [];
  get prizeLevels() {
    return this._prizeLevels;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._prizeLevels = [];
    for (let i = 0; i < count; i++) this._prizeLevels.push(new PrizeLevelMessageData(wrapper));
    return true;
  }
};
