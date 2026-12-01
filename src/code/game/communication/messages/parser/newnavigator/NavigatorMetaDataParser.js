var NavigatorMetaDataParser = class {
  static {
    __name(this, "NavigatorMetaDataParser");
  }
  _topLevelContexts = [];
  flush() {
    this._topLevelContexts = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._topLevelContexts.push(new TopLevelContext(e));
    return true;
  }
  get topLevelContexts() {
    return this._topLevelContexts;
  }
};
