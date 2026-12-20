var UserClassificationMessageParser = class {
  static {
    __name(this, "UserClassificationMessageParser");
  }
  _classifiedUsernameMap = null;
  _classifiedUserTypeMap = null;
  get classifiedUsernameMap() {
    return this._classifiedUsernameMap;
  }
  get classifiedUserTypeMap() {
    return this._classifiedUserTypeMap;
  }
  flush() {
    if (this._classifiedUsernameMap) {
      this._classifiedUsernameMap.dispose();
      this._classifiedUsernameMap = null;
    }
    if (this._classifiedUserTypeMap) {
      this._classifiedUserTypeMap.dispose();
      this._classifiedUserTypeMap = null;
    }
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._classifiedUsernameMap = new HabboMap();
    this._classifiedUserTypeMap = new HabboMap();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readString();
      let o = wrapper.readString();
      this._classifiedUsernameMap.add(a, s);
      this._classifiedUserTypeMap.add(a, o);
    }
    return true;
  }
};
