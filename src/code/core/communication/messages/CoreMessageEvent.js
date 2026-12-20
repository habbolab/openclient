var CoreMessageEvent = class {
  static {
    __name(this, "CoreMessageEvent");
  }
  _callback;
  _connection = null;
  _parserClass;
  _parser = null;
  constructor(callback, parserClass) {
    this._callback = callback;
    this._parserClass = parserClass;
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
  set connection(connection) {
    this._connection = connection;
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
  set parser(parser) {
    this._parser = parser;
  }
};
