var SharedGlobalPlaceholderList = class {
  static {
    __name(this, "SharedGlobalPlaceholderList");
  }
  _sharedPlaceholders = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._sharedPlaceholders.push(new SharedGlobalPlaceholder(wrapper));
  }
  get sharedPlaceholders() {
    return this._sharedPlaceholders;
  }
};
