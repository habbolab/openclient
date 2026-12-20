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
  constructor(wrapper) {
    this._totalEntries = wrapper.readInteger();
    this._currentPage = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    this._elements = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._elements.push(new WiredLogEntry(wrapper));
    let r = -1;
    let a = -1;
    let s = null;
    if (wrapper.readBoolean()) {
      r = wrapper.readByte();
    }
    if (wrapper.readBoolean()) {
      a = wrapper.readByte();
    }
    if (wrapper.readBoolean()) {
      s = wrapper.readString();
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
