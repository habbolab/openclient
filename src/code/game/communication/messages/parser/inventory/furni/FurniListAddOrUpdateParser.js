var FurniListAddOrUpdateParser = class {
  static {
    __name(this, "FurniListAddOrUpdateParser");
  }
  _furni = null;
  parse(e) {
    this._furni = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._furni.push(new FurniData(e));
    return true;
  }
  flush() {
    this._furni = null;
    return true;
  }
  getFurni() {
    return this._furni;
  }
};
