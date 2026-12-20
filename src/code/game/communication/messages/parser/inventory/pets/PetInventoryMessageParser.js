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
  parse(wrapper) {
    this._totalFragments = wrapper.readInteger();
    this._fragmentNo = wrapper.readInteger();
    this._petListFragment = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let petData = new PetData(wrapper);
      this._petListFragment.add(petData.id, petData);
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
