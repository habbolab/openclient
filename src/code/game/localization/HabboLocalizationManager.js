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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
  loadDefaultEmbedLocalizations(localizationId, allowFallback = true) {
    let assetName = `default_localizations_${localizationId}`;
    let localizationAsset = this.assets.getAssetByName(assetName);
    if (localizationAsset == null && localizationId !== "en" && allowFallback)
      return this.loadDefaultEmbedLocalizations("en", false);
    let defaultLocalizations = this.assets.getAssetByName("default_localizations");
    if (defaultLocalizations != null) {
      this.parseLocalizationData(String(defaultLocalizations.content ?? ""));
    }
    return localizationAsset != null
      ? (this.parseLocalizationData(String(localizationAsset.content ?? "")), true)
      : false;
  }
  getLocalizationWithParams(key, defaultValue = "", ...params) {
    if (params.length > 0) {
      let pairCount = Math.floor(params.length / 2);
      for (let i = 0; i < pairCount; i++) this.registerParameter(key, params[i * 2], params[i * 2 + 1]);
    }
    return this.getLocalization(key, defaultValue);
  }
  getLocalizationWithParamMap(localizationKey, defaultValue = "", map = null) {
    if (map != null)
      for (let i = 0; i < map.length; i++) {
        let key = map.getKey(i);
        if (key != null) {
          this.registerParameter(localizationKey, String(key), String(map.getWithIndex(i) ?? ""));
        }
      }
    return this.getLocalization(localizationKey, defaultValue);
  }
  getExternalVariablesUrl() {
    return this.getGameDataResources()?.getExternalVariablesUrl() ?? "";
  }
  getExternalVariablesHash() {
    return this.getGameDataResources()?.getExternalVariablesHash() ?? "";
  }
  getGameDataResourceUrl(resourceName) {
    return super.getGameDataResources()?.getResourceUrl(resourceName) ?? null;
  }
  getGameDataResourceHash(resourceName) {
    return super.getGameDataResources()?.getResourceHash(resourceName) ?? null;
  }
  getActiveLocalizationId() {
    return super.getActiveLocalizationId();
  }
  getLocalization(key, defaultValue = "") {
    return this.interpolate(super.getLocalization(key, defaultValue));
  }
  getAchievementName(badgeId) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    let existingKey = this.getExistingKey([
      `badge_name_al_${badgeId}`,
      `badge_name_al_${badgeBaseAndLevel.base}`,
      `badge_name_${badgeId}`,
      `badge_name_${badgeBaseAndLevel.base}`,
    ]);
    this.registerParameter(existingKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(existingKey) ?? "";
  }
  getAchievementDesc(badgeId, pointLimit) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    let existingKey = this.getExistingKey([
      `badge_desc_al_${badgeId}`,
      `badge_desc_al_${badgeBaseAndLevel.base}`,
      `badge_desc_${badgeId}`,
      `badge_desc_${badgeBaseAndLevel.base}`,
    ]);
    this.registerParameter(existingKey, "limit", `${pointLimit}`);
    this.registerParameter(existingKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(existingKey);
  }
  getAchievementInstruction(badgeId) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    let existingKey = this.getExistingKey([`badge_instruction_${badgeBaseAndLevel.base}`]);
    this.registerParameter(existingKey, "limit", `${this.getBadgePointLimit(badgeId)}`);
    return this.getLocalization(existingKey) ?? "";
  }
  getBadgeBaseName(badgeId) {
    return new BadgeBaseAndLevel(badgeId).base;
  }
  getBadgeName(badgeId) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    let localizationKey = this.fixBadLocalization(
      this.getExistingKey([`badge_name_${badgeId}`, `badge_name_${badgeBaseAndLevel.base}`]),
    );
    this.registerParameter(localizationKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    return this.getLocalization(localizationKey);
  }
  getBadgeDesc(badgeId) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    let localizationKey = this.fixBadLocalization(
      this.getExistingKey([`badge_desc_${badgeId}`, `badge_desc_${badgeBaseAndLevel.base}`]),
    );
    this.registerParameter(localizationKey, "limit", `${this.getBadgePointLimit(badgeId)}`);
    this.registerParameter(localizationKey, "roman", this.getRomanNumeral(badgeBaseAndLevel.level));
    let localization = this.getLocalization(localizationKey);
    return localizationKey === localization ? "" : localization;
  }
  getPreviousLevelBadgeId(badgeId) {
    let badgeBaseAndLevel = new BadgeBaseAndLevel(badgeId);
    badgeBaseAndLevel.level -= 1;
    return badgeBaseAndLevel.badgeId;
  }
  setBadgePointLimit(badgeId, limit) {
    this._badgePointLimits.set(badgeId, limit);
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
    let index = 1;
    for (; this.propertyExists(`localization.${index}`);) {
      let property = this.getProperty(`localization.${index}`);
      let code = this.getProperty(`localization.${index}.code`);
      let name = this.getProperty(`localization.${index}.name`);
      let url = this.getProperty(`localization.${index}.url`);
      this.registerLocalizationDefinition(property, name, url, code);
      index += 1;
    }
  }
  getBadgePointLimit(badgeId) {
    return this._badgePointLimits.get(badgeId) ?? 0;
  }
  getExistingKey(keys) {
    for (let key of keys) if (this.getLocalization(key) !== "") return key;
    return keys[0] ?? "";
  }
  getRomanNumeral(level) {
    return this._romanNumerals[Math.max(0, level - 1)] ?? "";
  }
  isSkipExternalsFlagSet() {
    return (this.flags & HabboLocalizationFlags.SKIP_EXTERNAL_LOCALIZATIONS) > 0;
  }
  parseEmbeddedLocalizations() {
    for (let assetName of ["development_localizations", "default_localizations"]) {
      let asset = this.assets.getAssetByName(assetName);
      if (asset != null) {
        this.parseLocalizationData(String(asset.content ?? ""));
        asset.dispose();
      }
    }
    let developmentLocalizations = this.assets.getAssetByName("development_localizations");
    if (developmentLocalizations != null) {
      this.assets.removeAsset(developmentLocalizations);
    }
  }
  fixBadLocalization(key) {
    return key.replace("${", "$").replace("{", "$").replace("}", "$");
  }
  handleLocalizationFailed(event) {
    this._localizationInitRequested = false;
    Core._rbf0f706b66f175("Failed loading gamedata hashes", Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION);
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
    let legacyHashesUrl = this.getProperty("gamedata.hashes.url");
    return legacyHashesUrl.includes("/gamedata/hashes") && !legacyHashesUrl.includes("/gamedata/hashes2")
      ? legacyHashesUrl.replace("/gamedata/hashes", "/gamedata/hashes2")
      : legacyHashesUrl;
  }
  localizationsReady() {
    this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
  }
};
