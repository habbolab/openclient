var ErrorReportStorage = class {
  static {
    __name(this, "ErrorReportStorage");
  }
  static _errorData = new HabboMap();
  static _debugData = new HabboMap();
  static getDebugData() {
    let debugData = "";
    for (let i = 0; i < this._debugData.length; i++) {
      let withIndex = this._debugData.getWithIndex(i) ?? "";
      debugData = i === 0 ? withIndex : `${debugData} ** ${withIndex}`;
    }
    return debugData.length > 400 ? debugData.slice(debugData.length - 400) : debugData;
  }
  static addDebugData(key, value) {
    this._debugData.remove(key);
    this._debugData.add(key, value);
  }
  static setParameter(name, value) {
    this._errorData.setProperty(name, value);
  }
  static getParameter(name) {
    return this._errorData.getProperty(name) ?? "";
  }
  static getParameterNames() {
    return this._errorData.getKeys();
  }
};
