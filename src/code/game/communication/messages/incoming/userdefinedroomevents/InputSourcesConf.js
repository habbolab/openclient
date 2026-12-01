var InputSourcesConf = class InputSourcesConf {
  static {
    __name(this, "InputSourcesConf");
  }
  static FURNI_SOURCE_FURNI_PICKS_1 = 100;
  static FURNI_SOURCE_FURNI_PICKS_2 = 101;
  static FURNI_SOURCE_SNAPSHOT = 110;
  _allowedFurniSources;
  _allowedUserSources;
  _defaultFurniSources;
  _defaultUserSources;
  constructor(e) {
    this._allowedFurniSources = InputSourcesConf.readAllowedSources(e);
    this._allowedUserSources = InputSourcesConf.readAllowedSources(e);
    this._defaultFurniSources = InputSourcesConf.readDefaultSources(e);
    this._defaultUserSources = InputSourcesConf.readDefaultSources(e);
  }
  static readAllowedSources(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) {
      t[a] = [];
      let s = e.readInteger();
      for (let o = 0; o < s; o++) t[a][o] = e.readInteger();
    }
    return t;
  }
  static readDefaultSources(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) t.push(e.readInteger());
    return t;
  }
  get amountFurniSelections() {
    return this._allowedFurniSources.length;
  }
  getAllowedFurniSources(e) {
    return this._allowedFurniSources[e];
  }
  get amountUserSelections() {
    return this._allowedUserSources.length;
  }
  getAllowedUserSources(e) {
    return this._allowedUserSources[e];
  }
  get defaultFurniSources() {
    return this._defaultFurniSources;
  }
  get defaultUserSources() {
    return this._defaultUserSources;
  }
  isUsingAdvancedSettings(e, t) {
    for (let r = 0; r < this._defaultFurniSources.length; r++) if (this._defaultFurniSources[r] !== e[r]) return true;
    for (let r = 0; r < this._defaultUserSources.length; r++) if (this._defaultUserSources[r] !== t[r]) return true;
    return false;
  }
  allowFurniSelection() {
    for (let e = 0; e < this.amountFurniSelections; e++) {
      let t = this.getAllowedFurniSources(e);
      if (
        t.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1) !== -1 ||
        t.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) !== -1 ||
        t.indexOf(InputSourcesConf.FURNI_SOURCE_SNAPSHOT) !== -1
      )
        return true;
    }
    return false;
  }
  isDualFurniPickingMode() {
    let e = false;
    let t = false;
    for (let r = 0; r < this.amountFurniSelections; r++) {
      let a = this.getAllowedFurniSources(r);
      if (
        a.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1) !== -1 ||
        a.indexOf(InputSourcesConf.FURNI_SOURCE_SNAPSHOT) !== -1
      ) {
        e = true;
      }
      if (a.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) !== -1) {
        t = true;
      }
    }
    return e && t;
  }
  isFurniSelectionDefault() {
    return this._defaultFurniSources.indexOf(100) !== -1 || this._defaultFurniSources.indexOf(101) !== -1;
  }
};
