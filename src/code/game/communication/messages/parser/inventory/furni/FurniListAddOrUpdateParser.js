var FurniListAddOrUpdateParser = class {
  static {
    __name(this, "FurniListAddOrUpdateParser");
  }
  _furni = null;
  parse(wrapper) {
    this._furni = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._furni.push(new FurniData(wrapper));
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
