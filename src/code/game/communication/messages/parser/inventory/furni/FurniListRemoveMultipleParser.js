var FurniListRemoveMultipleParser = class {
  static {
    __name(this, "FurniListRemoveMultipleParser");
  }
  _stripIds = null;
  parse(e) {
    this._stripIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._stripIds.push(e.readInteger());
    return true;
  }
  flush() {
    this._stripIds = null;
    return true;
  }
  get stripIds() {
    return this._stripIds;
  }
};
