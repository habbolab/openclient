var HabboLocalizationManager = class extends CoreLocalizationManager {
  static {
    __name(this, "HabboLocalizationManager");
  }
  _localizationInitRequested = false;
  _badgePointLimits = new globalThis.Map();
  _romanNumerals = [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
    "XIII",
    "XIV",
    "XV",
    "XVI",
    "XVII",
    "XVIII",
    "XIX",
    "XX",
    "XXI",
    "XXII",
    "XXIII",
    "XXIV",
    "XXV",
    "XXVI",
    "XXVII",
    "XXVIII",
    "XXIX",
    "XXX",
  ];
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this._skipExternals = this.isSkipExternalsFlagSet();
  }
  dispose() {
    if (!this.disposed) {
      if (!this._skipExternals) {
        this.context.events?.removeEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
      }
      super.dispose();
    }
  }
  initComponent() {
    super.initComponent();
    this._skipExternals = this.isSkipExternalsFlagSet();
    this.onAuthenticated ??= (event) => this.handleAuthenticated(event);
    this.configureLocalizationLocations();
    if (this._skipExternals) {
      this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
    } else {
      this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    }
  }
  loadDefaultEmbedLocalizations(e, t = true) {
    let r = `default_localizations_${e}`;
    let assetByName = this.assets.getAssetByName(r);
    if (assetByName == null && e !== "en" && t) return this.loadDefaultEmbedLocalizations("en", false);
    let assetByName2 = this.assets.getAssetByName("default_localizations");
    if (assetByName2 != null) {
      this.parseLocalizationData(String(assetByName2.content ?? ""));
    }
    return assetByName != null ? (this.parseLocalizationData(String(assetByName.content ?? "")), true) : false;
  }
  getLocalizationWithParams(e, t = "", ...r) {
    if (r.length > 0) {
      let a = Math.floor(r.length / 2);
      for (let i = 0; i < a; i++) this.registerParameter(e, r[i * 2], r[i * 2 + 1]);
    }
    return this.getLocalization(e, t);
  }
  getLocalizationWithParamMap(e, t = "", map = null) {
    if (map != null)
      for (let i = 0; i < map.length; i++) {
        let key = map.getKey(i);
        if (key != null) {
          this.registerParameter(e, String(key), String(map.getWithIndex(i) ?? ""));
        }
      }
    return this.getLocalization(e, t);
  }
  getExternalVariablesUrl() {
    return this.getGameDataResources()?.getExternalVariablesUrl() ?? "";
  }
  getExternalVariablesHash() {
    return this.getGameDataResources()?.getExternalVariablesHash() ?? "";
  }
  getGameDataResourceUrl(e) {
    return super.getGameDataResources()?.getResourceUrl(e) ?? null;
  }
  getGameDataResourceHash(e) {
    return super.getGameDataResources()?.getResourceHash(e) ?? null;
  }
  getActiveLocalizationId() {
    return super.getActiveLocalizationId();
  }
  getLocalization(e, t = "") {
    return this.interpolate(super.getLocalization(e, t));
  }
  getAchievementName(e) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    let existingKey = this.getExistingKey([
      `badge_name_al_${e}`,
      `badge_name_al_${badgeBaseAndLevel.base}`,
      `badge_name_${e}`,
      `badge_name_${badgeBaseAndLevel.base}`,
    ]);
    this.registerParameter(existingKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(existingKey) ?? "";
  }
  getAchievementDesc(e, t) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    let existingKey = this.getExistingKey([
      `badge_desc_al_${e}`,
      `badge_desc_al_${badgeBaseAndLevel.base}`,
      `badge_desc_${e}`,
      `badge_desc_${badgeBaseAndLevel.base}`,
    ]);
    this.registerParameter(existingKey, "limit", `${t}`);
    this.registerParameter(existingKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(existingKey);
  }
  getAchievementInstruction(e) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    let existingKey = this.getExistingKey([`badge_instruction_${badgeBaseAndLevel.base}`]);
    this.registerParameter(existingKey, "limit", `${this.getBadgePointLimit(e)}`);
    return this.getLocalization(existingKey) ?? "";
  }
  getBadgeBaseName(e) {
    return new BadgeBaseAndLevel(e).base;
  }
  getBadgeName(e) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    let r = this.fixBadLocalization(this.getExistingKey([`badge_name_${e}`, `badge_name_${badgeBaseAndLevel.base}`]));
    this.registerParameter(r, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(r);
  }
  getBadgeDesc(e) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    let r = this.fixBadLocalization(this.getExistingKey([`badge_desc_${e}`, `badge_desc_${badgeBaseAndLevel.base}`]));
    this.registerParameter(r, "limit", `${this.getBadgePointLimit(e)}`);
    this.registerParameter(r, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    let localization = this.getLocalization(r);
    return r === localization ? "" : localization;
  }
  getPreviousLevelBadgeId(e) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(e);
    badgeBaseAndLevel.level -= 1;
    return badgeBaseAndLevel.badgeId;
  }
  setBadgePointLimit(e, t) {
    this._badgePointLimits.set(e, t);
  }
  requestLocalizationInit() {
    if (!this._localizationInitRequested) {
      this._localizationInitRequested = true;
      this.onLocalizationLoaded ??= (event) => this.handleLocalizationLoaded(event);
      this.onManagerLocalizationFailed ??= (event) => this.handleLocalizationFailed(event);
      this.events.addEventListener?.(LocalizationEventType.LOCALIZATION_LOADED, this.onLocalizationLoaded);
      this.events.addEventListener?.(LocalizationEventType.LOCALIZATION_FAILED, this.onManagerLocalizationFailed);
      super.loadLocalizationFromURL(this.getGameDataHashesUrl(), this.getProperty(HabboProperty.ENVIRONMENT_ID));
    }
  }
  handleAuthenticated(event) {
    this.requestLocalizationInit();
  }
  configureLocalizationLocations() {
    let e = 1;
    for (; this.propertyExists(`localization.${e}`);) {
      let property = this.getProperty(`localization.${e}`);
      let property2 = this.getProperty(`localization.${e}.code`);
      let property3 = this.getProperty(`localization.${e}.name`);
      let s = this.getProperty(`localization.${e}.url`);
      this.registerLocalizationDefinition(property, property3, s, property2);
      e += 1;
    }
  }
  getBadgePointLimit(e) {
    return this._badgePointLimits.get(e) ?? 0;
  }
  getExistingKey(e) {
    for (let t of e) if (this.getLocalization(t) !== "") return t;
    return e[0] ?? "";
  }
  getRomanNumeral(e) {
    return this._romanNumerals[Math.max(0, e - 1)] ?? "";
  }
  isSkipExternalsFlagSet() {
    return (this.flags & HabboLocalizationFlags.SKIP_EXTERNAL_LOCALIZATIONS) > 0;
  }
  parseEmbeddedLocalizations() {
    for (let t of ["development_localizations", "default_localizations"]) {
      let assetByName = this.assets.getAssetByName(t);
      if (assetByName != null) {
        this.parseLocalizationData(String(assetByName.content ?? ""));
        assetByName.dispose();
      }
    }
    let assetByName = this.assets.getAssetByName("development_localizations");
    if (assetByName != null) {
      this.assets.removeAsset(assetByName);
    }
  }
  fixBadLocalization(e) {
    return e.replace("${", "$").replace("{", "$").replace("}", "$");
  }
  handleLocalizationFailed(event) {
    this._localizationInitRequested = false;
    Core.crash("Failed loading gamedata hashes", Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION);
  }
  handleLocalizationLoaded(event) {
    this._localizationInitRequested = false;
    this.events.removeEventListener?.(LocalizationEventType.LOCALIZATION_LOADED, this.onLocalizationLoaded);
    this.events.removeEventListener?.(LocalizationEventType.LOCALIZATION_FAILED, this.onManagerLocalizationFailed);
    this.localizationsReady();
  }
  getGameDataHashesUrl() {
    let property = this.getProperty("gamedata.hashes2.url");
    if (property.length > 0) return property;
    let property2 = this.getProperty("gamedata.hashes.url");
    return property2.includes("/gamedata/hashes") && !property2.includes("/gamedata/hashes2")
      ? property2.replace("/gamedata/hashes", "/gamedata/hashes2")
      : property2;
  }
  localizationsReady() {
    this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
  }
};
