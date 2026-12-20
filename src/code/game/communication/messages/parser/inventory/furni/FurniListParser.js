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
  parse(wrapper) {
    this._totalFragments = wrapper.readInteger();
    this._fragmentNo = wrapper.readInteger();
    this._furniFragment = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let furniData = new FurniData(wrapper);
      this._furniFragment.add(furniData.itemId, furniData);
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
