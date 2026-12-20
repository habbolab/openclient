var HabboSearchResultMessageParser = class {
  static {
    __name(this, "HabboSearchResultMessageParser");
  }
  _friends = [];
  _others_ = [];
  get friends() {
    return this._friends;
  }
  get others() {
    return this._others_;
  }
  flush() {
    this._friends = [];
    this._others_ = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._friends.push(new HabboSearchResultData(wrapper));
    let othersCount = wrapper.readInteger();
    for (let i = 0; i < othersCount; i++) this._others_.push(new HabboSearchResultData(wrapper));
    return true;
  }
};
