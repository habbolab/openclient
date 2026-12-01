var UserEventCatsMessageParser = class {
  static {
    __name(this, "UserEventCatsMessageParser");
  }
  _eventCategories = null;
  parse(e) {
    this._eventCategories = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._eventCategories.push(new EventCategory(e));
    return true;
  }
  flush() {
    this._eventCategories = null;
    return true;
  }
  get eventCategories() {
    return this._eventCategories;
  }
};
