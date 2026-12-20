var ObjectRemoveConfirmMessageParser = class {
  static {
    __name(this, "ObjectRemoveConfirmMessageParser");
  }
  _category = 0;
  _id = 0;
  _confirmTitle = null;
  _confirmBody = null;
  get category() {
    return this._category;
  }
  get id() {
    return this._id;
  }
  get confirmTitle() {
    return this._confirmTitle;
  }
  get confirmBody() {
    return this._confirmBody;
  }
  flush() {
    this._category = 0;
    this._id = 0;
    this._confirmBody = null;
    this._confirmTitle = null;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._category =
          wrapper.readInteger() === 1
            ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
            : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE),
        (this._id = wrapper.readInteger()),
        (this._confirmTitle = wrapper.readString()),
        (this._confirmBody = wrapper.readString()),
        true)
      : false;
  }
};
