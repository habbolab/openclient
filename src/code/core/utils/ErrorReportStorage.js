var ErrorReportStorage = class {
  static {
    __name(this, "ErrorReportStorage");
  }
  static _errorData = new HabboMap();
  static _debugData = new HabboMap();
  static _breadcrumbList = [];
  static _logs = [];
  static _userIdValue = 0;
  static _onUserIdChanged;
  static get userId_() {
    return this._userIdValue;
  }
  static set userId_(appName) {
    let siteId = Number.isSafeInteger(appName) && appName > 0 ? appName : 0;
    if (siteId !== this._userIdValue) {
      if (this._userIdValue) {
        this._breadcrumbList.length = 0;
        this._logs.length = 0;
      }
      this._userIdValue = siteId;
      this._onUserIdChanged?.();
    }
  }
  static startSession_(userId) {
    this.userId_ = 0;
    this._onUserIdChanged = userId;
    this._breadcrumbList.length = 0;
    this._logs.length = 0;
    this.addBreadcrumb("SessionStart");
  }
  static addBreadcrumb(message, category) {
    if (!StartupPhaseNames.has(message)) return;
    if (this._breadcrumbList.length === 32) {
      this._breadcrumbList.shift();
    }
    let isFatal = [getTimestamp(), message];
    if (message === "EnterRoom" && typeof category?.firstVisit == "boolean") {
      isFatal[2] = { firstVisit: category.firstVisit };
    } else {
      if ((message === "Catalog" || message === "Help") && typeof category?.open == "boolean") {
        isFatal[2] = { open: category.open };
      }
    }
    this._breadcrumbList.push(isFatal);
  }
  static breadcrumbs() {
    return JSON.stringify(this._breadcrumbList);
  }
  static addLog(kind) {
    let message = LogLevelByEvent.get(kind);
    if (message) {
      if (this._logs.length === 32) {
        this._logs.shift();
      }
      this._logs.push([getTimestamp(), message, kind]);
    }
  }
  static logs() {
    return JSON.stringify(this._logs);
  }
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
  static getParameterKeys() {
    return this._errorData.getKeys();
  }
};
