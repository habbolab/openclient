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
    let sources = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      sources[i] = [];
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) sources[i][j] = wrapper.readInteger();
    }
    return sources;
  }
  static readDefaultSources(wrapper) {
    let sources = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) sources.push(wrapper.readInteger());
    return sources;
  }
  get amountFurniSelections() {
    return this._allowedFurniSources.length;
  }
  getAllowedFurniSources(index) {
    return this._allowedFurniSources[index];
  }
  get amountUserSelections() {
    return this._allowedUserSources.length;
  }
  getAllowedUserSources(index) {
    return this._allowedUserSources[index];
  }
  get defaultFurniSources() {
    return this._defaultFurniSources;
  }
  get defaultUserSources() {
    return this._defaultUserSources;
  }
  isUsingAdvancedSettings(furniSources, userSources) {
    for (let i = 0; i < this._defaultFurniSources.length; i++)
      if (this._defaultFurniSources[i] !== furniSources[i]) return true;
    for (let i = 0; i < this._defaultUserSources.length; i++)
      if (this._defaultUserSources[i] !== userSources[i]) return true;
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
    let hasFirstPick = false;
    let hasSecondPick = false;
    for (let i = 0; i < this.amountFurniSelections; i++) {
      let allowedFurniSources = this.getAllowedFurniSources(i);
      if (
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1) !== -1 ||
        allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_SNAPSHOT) !== -1
      ) {
        hasFirstPick = true;
      }
      if (allowedFurniSources.indexOf(InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) !== -1) {
        hasSecondPick = true;
      }
    }
    return hasFirstPick && hasSecondPick;
  }
  isFurniSelectionDefault() {
    return this._defaultFurniSources.indexOf(100) !== -1 || this._defaultFurniSources.indexOf(101) !== -1;
  }
};
