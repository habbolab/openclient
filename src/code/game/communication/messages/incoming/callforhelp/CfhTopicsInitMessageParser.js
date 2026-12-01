var CfhTopicsInitMessageParser = class {
  static {
    __name(this, "CfhTopicsInitMessageParser");
  }
  callForHelpCategories = null;
  _disposed = false;
  flush() {
    if (this._disposed) return true;
    this._disposed = true;
    if (this.callForHelpCategories) for (let e of this.callForHelpCategories) e.dispose();
    this.callForHelpCategories = null;
    return true;
  }
  parse(e) {
    this._disposed = false;
    this.callForHelpCategories = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.callForHelpCategories.push(new CallForHelpCategoryData(e));
    return true;
  }
};
