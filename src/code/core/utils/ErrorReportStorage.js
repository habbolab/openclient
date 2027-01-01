var ErrorReportStorage = class {
  static {
    __name(this, "ErrorReportStorage");
  }
  static _errorData = new HabboMap();
  static _debugData = new HabboMap();
  static _rd03bfcf7a6c61a = [];
  static _rada34b9f53e9f9 = 0;
  static get _rfd62035cc7c4f4() {
    return this._rada34b9f53e9f9;
  }
  static set _rfd62035cc7c4f4(e) {
    if (this._rada34b9f53e9f9 && this._rada34b9f53e9f9 !== e) {
      this._rd03bfcf7a6c61a.length = 0;
    }
    this._rada34b9f53e9f9 = Number.isSafeInteger(e) && e > 0 ? e : 0;
  }
  static _r6f32edbea1094d() {
    this._rada34b9f53e9f9 = 0;
    this._rd03bfcf7a6c61a.length = 0;
    this._r4c9b3c3cdc5838("SessionStart");
  }
  static _r4c9b3c3cdc5838(e) {
    if (this._rd03bfcf7a6c61a.length === 32) {
      this._rd03bfcf7a6c61a.shift();
    }
    this._rd03bfcf7a6c61a.push([getTimer(), e]);
  }
  static breadcrumbs() {
    return JSON.stringify(this._rd03bfcf7a6c61a);
  }
  static _rc215cb230a3afe() {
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
