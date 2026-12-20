var RarityCategoryData = class {
  static {
    __name(this, "RarityCategoryData");
  }
  _chance;
  _breeds;
  constructor(wrapper) {
    this._chance = wrapper.readInteger();
    this._breeds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._breeds.push(wrapper.readInteger());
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
