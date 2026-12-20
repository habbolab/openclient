var NavigatorMetaDataParser = class {
  static {
    __name(this, "NavigatorMetaDataParser");
  }
  _topLevelContexts = [];
  flush() {
    this._topLevelContexts = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._topLevelContexts.push(new TopLevelContext(wrapper));
    return true;
  }
  get topLevelContexts() {
    return this._topLevelContexts;
  }
};
