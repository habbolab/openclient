var ErrorReportStorage = class {
  static {
    __name(this, "ErrorReportStorage");
  }
  static _errorData = new HabboMap();
  static _debugData = new HabboMap();
  static getDebugData() {
    let e = "";
    for (let i = 0; i < this._debugData.length; i++) {
      let withIndex = this._debugData.getWithIndex(i) ?? "";
      e = i === 0 ? withIndex : `${e} ** ${withIndex}`;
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
