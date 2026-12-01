var BadgesParser = class {
  static {
    __name(this, "BadgesParser");
  }
  _totalFragments = 0;
  _fragmentNo = 0;
  _currentFragment = null;
  flush() {
    if (this._currentFragment) {
      this._currentFragment.dispose();
      this._currentFragment = null;
    }
    return true;
  }
  parse(e) {
    this._totalFragments = e.readInteger();
    this._fragmentNo = e.readInteger();
    this._currentFragment = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      this._currentFragment.add(s, new BadgeInventoryData(a, s, e.readInteger(), e.readInteger()));
    }
    return true;
  }
  get totalFragments() {
    return this._totalFragments;
  }
  get fragmentNo() {
    return this._fragmentNo;
  }
  get currentFragment() {
    return this._currentFragment;
  }
};
