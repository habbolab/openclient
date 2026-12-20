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
  parse(wrapper) {
    this._totalFragments = wrapper.readInteger();
    this._fragmentNo = wrapper.readInteger();
    this._currentFragment = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let badgeId = wrapper.readInteger();
      let badgeCode = wrapper.readString();
      this._currentFragment.add(
        badgeCode,
        new BadgeInventoryData(badgeId, badgeCode, wrapper.readInteger(), wrapper.readInteger()),
      );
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
