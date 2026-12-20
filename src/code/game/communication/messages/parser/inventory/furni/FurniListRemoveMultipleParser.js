var FurniListRemoveMultipleParser = class {
  static {
    __name(this, "FurniListRemoveMultipleParser");
  }
  _stripIds = null;
  parse(wrapper) {
    this._stripIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._stripIds.push(wrapper.readInteger());
    return true;
  }
  flush() {
    this._stripIds = null;
    return true;
  }
  get stripIds() {
    return this._stripIds;
  }
};
