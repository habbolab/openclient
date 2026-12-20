var LocalizedTextField = class LocalizedTextField extends TextField {
  static {
    __name(this, "LocalizedTextField");
  }
  static _localizationManager = null;
  _localized = false;
  _key = "";
  static set localizationManager(coreLocalizationManager) {
    LocalizedTextField._localizationManager = coreLocalizationManager;
  }
  static get localizationManager() {
    return LocalizedTextField._localizationManager;
  }
  dispose() {
    this.removeOldLocalization(this._key);
  }
  set htmlText(e) {
    super.htmlText = e;
    this.checkLocalization(e);
  }
  get htmlText() {
    return super.htmlText;
  }
  set localization(e) {
    super.htmlText = e ?? "";
  }
  removeOldLocalization(e) {
    if (!this._localized) return;
    let localizationManager = LocalizedTextField.localizationManager;
    localizationManager?.removeListener(e.slice(2, e.indexOf("}")), this);
    this._localized = false;
  }
  checkLocalization(key) {
    let localizationManager = LocalizedTextField.localizationManager;
    if (localizationManager != null && key !== "" && key.startsWith("${")) {
      this.removeOldLocalization(this._key);
      this._key = key;
      this._localized = true;
      localizationManager.registerListener(key.slice(2, key.indexOf("}")), this);
    }
  }
};
