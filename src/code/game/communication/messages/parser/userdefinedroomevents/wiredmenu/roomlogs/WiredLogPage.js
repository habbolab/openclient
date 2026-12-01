var WiredLogPage = class {
  static {
    __name(this, "WiredLogPage");
  }
  _amount;
  _currentPage;
  _elements;
  _logLevelFilter;
  _logSourceFilter;
  _query;
  _totalEntries;
  constructor(e) {
    this._totalEntries = e.readInteger();
    this._currentPage = e.readInteger();
    this._amount = e.readInteger();
    this._elements = [];
    let t = e.readInteger();
    for (let o = 0; o < t; o++) this._elements.push(new WiredLogEntry(e));
    let r = -1;
    let a = -1;
    let s = null;
    if (e.readBoolean()) {
      r = e.readByte();
    }
    if (e.readBoolean()) {
      a = e.readByte();
    }
    if (e.readBoolean()) {
      s = e.readString();
    }
    this._logLevelFilter = r;
    this._logSourceFilter = a;
    this._query = s;
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get currentPage() {
    return this._currentPage;
  }
  get amount() {
    return this._amount;
  }
  get elements() {
    return this._elements;
  }
  get logLevelFilter() {
    return this._logLevelFilter;
  }
  get logSourceFilter() {
    return this._logSourceFilter;
  }
  get query() {
    return this._query;
  }
};
