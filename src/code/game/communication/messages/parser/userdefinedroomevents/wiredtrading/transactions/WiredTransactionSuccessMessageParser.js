var WiredTransactionSuccessMessageParser = class WiredTransactionSuccessMessageParser {
  static {
    __name(this, "WiredTransactionSuccessMessageParser");
  }
  static _nextInternalId = 1;
  _contents = null;
  flush() {
    this._contents = null;
    return true;
  }
  parse(e) {
    let t = WiredTransactionSuccessMessageParser._nextInternalId++;
    this._contents = new WiredTransactionSuccessContents(t, e);
    return true;
  }
  get contents() {
    return this._contents;
  }
};
