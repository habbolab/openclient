var UserTagsMessageParser = class {
  static {
    __name(this, "UserTagsMessageParser");
  }
  _tags = [];
  _userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._tags = [];
    this._userId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tags.push(e.readString());
    return true;
  }
  get tags() {
    return this._tags.slice();
  }
  get userId() {
    return this._userId;
  }
};
