var UserFlatCatsMessageParser = class {
  static {
    __name(this, "UserFlatCatsMessageParser");
  }
  _nodes = null;
  parse(wrapper) {
    this._nodes = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._nodes.push(new FlatCategory(wrapper));
    return true;
  }
  flush() {
    this._nodes = null;
    return true;
  }
  get nodes() {
    return this._nodes;
  }
};
