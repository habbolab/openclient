var CoreMessageEvent = class {
  static {
    __name(this, "CoreMessageEvent");
  }
  _callback;
  _connection = null;
  _parserClass;
  _parser = null;
  constructor(e, t) {
    this._callback = e;
    this._parserClass = t;
  }
  dispose() {
    this._callback = null;
    this._parserClass = null;
    this._connection = null;
    this._parser = null;
  }
  get callback() {
    return this._callback ?? (() => {});
  }
  set connection(e) {
    this._connection = e;
  }
  get connection() {
    return this._connection;
  }
  get parserClass() {
    return this._parserClass;
  }
  get parser() {
    return this._parser;
  }
  set parser(e) {
    this._parser = e;
  }
};
