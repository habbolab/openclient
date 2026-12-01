var UserFlatCatsMessageParser = class {
  static {
    __name(this, "UserFlatCatsMessageParser");
  }
  _nodes = null;
  parse(e) {
    this._nodes = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._nodes.push(new FlatCategory(e));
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
