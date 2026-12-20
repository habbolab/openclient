var UserEventCatsMessageParser = class {
  static {
    __name(this, "UserEventCatsMessageParser");
  }
  _eventCategories = null;
  parse(wrapper) {
    this._eventCategories = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._eventCategories.push(new EventCategory(wrapper));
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
