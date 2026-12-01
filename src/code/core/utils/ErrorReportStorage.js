var ErrorReportStorage = class {
  static {
    __name(this, "ErrorReportStorage");
  }
  static _errorData = new HabboMap();
  static _debugData = new HabboMap();
  static getDebugData() {
    let e = "";
    for (let t = 0; t < this._debugData.length; t++) {
      let r = this._debugData.getWithIndex(t) ?? "";
      e = t === 0 ? r : `${e} ** ${r}`;
    }
    return e.length > 400 ? e.slice(e.length - 400) : e;
  }
  static addDebugData(e, t) {
    this._debugData.remove(e);
    this._debugData.add(e, t);
  }
  static setParameter(e, t) {
    this._errorData.setProperty(e, t);
  }
  static getParameter(e) {
    return this._errorData.getProperty(e) ?? "";
  }
  static getParameterNames() {
    return this._errorData.getKeys();
  }
};
