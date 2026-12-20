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
  constructor(wrapper) {
    this._allowedFurniSources = InputSourcesConf.readAllowedSources(wrapper);
    this._allowedUserSources = InputSourcesConf.readAllowedSources(wrapper);
    this._defaultFurniSources = InputSourcesConf.readDefaultSources(wrapper);
    this._defaultUserSources = InputSourcesConf.readDefaultSources(wrapper);
  }
  static readAllowedSources(wrapper) {
    let t = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      t[i] = [];
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) t[i][j] = wrapper.readInteger();
    }
    return t;
  }
  static readDefaultSources(wrapper) {
    let t = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) t.push(wrapper.readInteger());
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
    for (let i = 0; i < this._defaultFurniSources.length; i++) if (this._defaultFurniSources[i] !== e[i]) return true;
    for (let i = 0; i < this._defaultUserSources.length; i++) if (this._defaultUserSources[i] !== t[i]) return true;
    return false;
  }
  allowFurniSelection() {
    for (let i = 0; i < this.amountFurniSelections; i++) {
      let allowedFurniSources = this.getAllowedFurniSources(i);
      if (
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1) !== -1 ||
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) !== -1 ||
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_SNAPSHOT) !== -1
      )
        return true;
    }
    return false;
  }
  isDualFurniPickingMode() {
    let e = false;
    let t = false;
    for (let i = 0; i < this.amountFurniSelections; i++) {
      let allowedFurniSources = this.getAllowedFurniSources(i);
      if (
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1) !== -1 ||
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_SNAPSHOT) !== -1
      ) {
        e = true;
      }
      if (allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) !== -1) {
        t = true;
      }
    }
    return e && t;
  }
  isFurniSelectionDefault() {
    return this._defaultFurniSources.indexOf(100) !== -1 || this._defaultFurniSources.indexOf(101) !== -1;
  }
};
