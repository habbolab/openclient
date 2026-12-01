var LocalizedSprite = class LocalizedSprite extends FlashSprite {
  static {
    __name(this, "LocalizedSprite");
  }
  static _localizationManager = null;
  _localized = false;
  static set localizationManager(e) {
    LocalizedSprite._localizationManager = e;
  }
  static get localizationManager() {
    return LocalizedSprite._localizationManager;
  }
  dispose() {
    this.removeOldLocalization(this.getLocalizationKey());
  }
  set localization(e) {
    this.setLocalizedText(e ?? "");
  }
  removeOldLocalization(e) {
    if (!this._localized) return;
    let t = LocalizedSprite.localizationManager;
    t?.removeListener(e.slice(2, e.indexOf("}")), this);
    this._localized = false;
  }
  checkLocalization(e) {
    let t = LocalizedSprite.localizationManager;
    if (t != null && e !== "" && e.startsWith("${")) {
      this._localized = true;
      t.registerListener(e.slice(2, e.indexOf("}")), this);
    }
  }
  getLocalizationKey() {
    return "";
  }
  setLocalizedText(e) {}
};
