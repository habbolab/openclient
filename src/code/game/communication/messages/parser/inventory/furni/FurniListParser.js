var FurniListParser = class {
  static {
    __name(this, "FurniListParser");
  }
  _totalFragments = 0;
  _fragmentNo = 0;
  _furniFragment = null;
  get totalFragments() {
    return this._totalFragments;
  }
  get fragmentNo() {
    return this._fragmentNo;
  }
  get furniFragment() {
    return this._furniFragment;
  }
  parse(e) {
    this._totalFragments = e.readInteger();
    this._fragmentNo = e.readInteger();
    this._furniFragment = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new FurniData(e);
      this._furniFragment.add(a.itemId, a);
    }
    return true;
  }
  flush() {
    if (this._furniFragment) {
      this._furniFragment.dispose();
      this._furniFragment = null;
    }
    return true;
  }
};
