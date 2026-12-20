var UserTagsMessageParser = class {
  static {
    __name(this, "UserTagsMessageParser");
  }
  _tags = [];
  _userId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._tags = [];
    this._userId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tags.push(wrapper.readString());
    return true;
  }
  get tags() {
    return this._tags.slice();
  }
  get userId() {
    return this._userId;
  }
};
