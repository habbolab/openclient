var GroupSearchResultMessageParser = class {
  static {
    __name(this, "GroupSearchResultMessageParser");
  }
  requestId = 0;
  resultCode = 0;
  _r29479b22697430 = 0;
  pageIndex = 0;
  pageSize = 0;
  normalizedQuery = null;
  _r64bc5e13ca9876 = 0;
  entries = null;
  flush() {
    this.entries = null;
    this.normalizedQuery = null;
    return true;
  }
  parse(e) {
    this.requestId = e.readInteger();
    this.resultCode = e.readInteger();
    this._r29479b22697430 = e.readInteger();
    this.pageIndex = e.readInteger();
    this.pageSize = e.readInteger();
    this.normalizedQuery = e.readString();
    this._r64bc5e13ca9876 = e.readInteger();
    let t = e.readInteger();
    this.entries = [];
    for (let r = 0; r < t; r++) this.entries.push(new HabboGroupBrowserEntryData(e, this._r29479b22697430));
    return true;
  }
};
