var CfhTopicsInitMessageParser = class {
  static {
    __name(this, "CfhTopicsInitMessageParser");
  }
  callForHelpCategories = null;
  _disposed = false;
  flush() {
    if (this._disposed) return true;
    this._disposed = true;
    if (this.callForHelpCategories) for (let category of this.callForHelpCategories) category.dispose();
    this.callForHelpCategories = null;
    return true;
  }
  parse(wrapper) {
    this._disposed = false;
    this.callForHelpCategories = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.callForHelpCategories.push(new CallForHelpCategoryData(wrapper));
    return true;
  }
};
