var LocalizedTextField = class LocalizedTextField extends TextField {
  static {
    __name(this, "LocalizedTextField");
  }
  static _localizationManager = null;
  _localized = false;
  _key = "";
  static set localizationManager(e) {
    LocalizedTextField._localizationManager = e;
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
    let t = LocalizedTextField.localizationManager;
    t?.removeListener(e.slice(2, e.indexOf("}")), this);
    this._localized = false;
  }
  checkLocalization(e) {
    let t = LocalizedTextField.localizationManager;
    if (t != null && e !== "" && e.startsWith("${")) {
      this.removeOldLocalization(this._key);
      this._key = e;
      this._localized = true;
      t.registerListener(e.slice(2, e.indexOf("}")), this);
    }
  }
};
