var LocalizedSprite = class LocalizedSprite extends FlashSprite {
  static {
    __name(this, "LocalizedSprite");
  }
  static _localizationManager = null;
  _localized = false;
  static set localizationManager(coreLocalizationManager) {
    LocalizedSprite._localizationManager = coreLocalizationManager;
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
    let localizationManager = LocalizedSprite.localizationManager;
    localizationManager?.removeListener(e.slice(2, e.indexOf("}")), this);
    this._localized = false;
  }
  checkLocalization(e) {
    let localizationManager = LocalizedSprite.localizationManager;
    if (localizationManager != null && e !== "" && e.startsWith("${")) {
      this._localized = true;
      localizationManager.registerListener(e.slice(2, e.indexOf("}")), this);
    }
  }
  getLocalizationKey() {
    return "";
  }
  setLocalizedText(e) {}
};
