var SharedGlobalPlaceholderList = class {
  static {
    __name(this, "SharedGlobalPlaceholderList");
  }
  _sharedPlaceholders = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._sharedPlaceholders.push(new SharedGlobalPlaceholder(e));
  }
  get sharedPlaceholders() {
    return this._sharedPlaceholders;
  }
};
