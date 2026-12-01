var RarityCategoryData = class {
  static {
    __name(this, "RarityCategoryData");
  }
  _chance;
  _breeds;
  constructor(e) {
    this._chance = e.readInteger();
    this._breeds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._breeds.push(e.readInteger());
  }
  dispose() {
    this._chance = -1;
    this._breeds = [];
  }
  get chance() {
    return this._chance;
  }
  get breeds() {
    return this._breeds;
  }
};
