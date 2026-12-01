var PetInventoryMessageParser = class {
  static {
    __name(this, "PetInventoryMessageParser");
  }
  _totalFragments = 0;
  _fragmentNo = 0;
  _petListFragment = null;
  flush() {
    if (this._petListFragment) {
      this._petListFragment.dispose();
      this._petListFragment = null;
    }
    return true;
  }
  parse(e) {
    this._totalFragments = e.readInteger();
    this._fragmentNo = e.readInteger();
    this._petListFragment = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new PetData(e);
      this._petListFragment.add(a.id, a);
    }
    return true;
  }
  get petListFragment() {
    return this._petListFragment;
  }
  get totalFragments() {
    return this._totalFragments;
  }
  get fragmentNo() {
    return this._fragmentNo;
  }
};
