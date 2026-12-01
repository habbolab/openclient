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
  parse(e) {
    let t = e.readInteger();
    this._prizeLevels = [];
    for (let r = 0; r < t; r++) this._prizeLevels.push(new PrizeLevelMessageData(e));
    return true;
  }
};
