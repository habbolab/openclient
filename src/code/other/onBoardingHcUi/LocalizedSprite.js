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
  set localization(text) {
    this.setLocalizedText(text ?? "");
  }
  removeOldLocalization(key) {
    if (!this._localized) return;
    let localizationManager = LocalizedSprite.localizationManager;
    localizationManager?.removeListener(key.slice(2, key.indexOf("}")), this);
    this._localized = false;
  }
  checkLocalization(key) {
    let localizationManager = LocalizedSprite.localizationManager;
    if (localizationManager != null && key !== "" && key.startsWith("${")) {
      this._localized = true;
      localizationManager.registerListener(key.slice(2, key.indexOf("}")), this);
    }
  }
  getLocalizationKey() {
    return "";
  }
  setLocalizedText(text) {}
};
