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
  constructor(e, t = 0, r = null) {
    super(e, t, r);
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
    this.onAuthenticated ??= (e) => this.handleAuthenticated(e);
    this.configureLocalizationLocations();
    if (this._skipExternals) {
      this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
    } else {
      this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    }
  }
  loadDefaultEmbedLocalizations(e, t = true) {
    let r = `default_localizations_${e}`;
    let a = this.assets.getAssetByName(r);
    if (a == null && e !== "en" && t) return this.loadDefaultEmbedLocalizations("en", false);
    let s = this.assets.getAssetByName("default_localizations");
    if (s != null) {
      this.parseLocalizationData(String(s.content ?? ""));
    }
    return a != null ? (this.parseLocalizationData(String(a.content ?? "")), true) : false;
  }
  getLocalizationWithParams(e, t = "", ...r) {
    if (r.length > 0) {
      let a = Math.floor(r.length / 2);
      for (let s = 0; s < a; s++) this.registerParameter(e, r[s * 2], r[s * 2 + 1]);
    }
    return this.getLocalization(e, t);
  }
  getLocalizationWithParamMap(e, t = "", r = null) {
    if (r != null)
      for (let a = 0; a < r.length; a++) {
        let s = r.getKey(a);
        if (s != null) {
          this.registerParameter(e, String(s), String(r.getWithIndex(a) ?? ""));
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
    let t = new BadgeBaseAndLevel(e);
    let r = this.getExistingKey([
      `badge_name_al_${e}`,
      `badge_name_al_${t.base}`,
      `badge_name_${e}`,
      `badge_name_${t.base}`,
    ]);
    this.registerParameter(r, "roman", this.getRomanNumeral(t.level));
    return this.getLocalization(r) ?? "";
  }
  getAchievementDesc(e, t) {
    let r = new BadgeBaseAndLevel(e);
    let a = this.getExistingKey([
      `badge_desc_al_${e}`,
      `badge_desc_al_${r.base}`,
      `badge_desc_${e}`,
      `badge_desc_${r.base}`,
    ]);
    this.registerParameter(a, "limit", `${t}`);
    this.registerParameter(a, "roman", this.getRomanNumeral(r.level));
    return this.getLocalization(a);
  }
  getAchievementInstruction(e) {
    let t = new BadgeBaseAndLevel(e);
    let r = this.getExistingKey([`badge_instruction_${t.base}`]);
    this.registerParameter(r, "limit", `${this.getBadgePointLimit(e)}`);
    return this.getLocalization(r) ?? "";
  }
  getBadgeBaseName(e) {
    return new BadgeBaseAndLevel(e).base;
  }
  getBadgeName(e) {
    let t = new BadgeBaseAndLevel(e);
    let r = this.fixBadLocalization(this.getExistingKey([`badge_name_${e}`, `badge_name_${t.base}`]));
    this.registerParameter(r, "roman", this.getRomanNumeral(t.level));
    return this.getLocalization(r);
  }
  getBadgeDesc(e) {
    let t = new BadgeBaseAndLevel(e);
    let r = this.fixBadLocalization(this.getExistingKey([`badge_desc_${e}`, `badge_desc_${t.base}`]));
    this.registerParameter(r, "limit", `${this.getBadgePointLimit(e)}`);
    this.registerParameter(r, "roman", this.getRomanNumeral(t.level));
    let a = this.getLocalization(r);
    return r === a ? "" : a;
  }
  getPreviousLevelBadgeId(e) {
    let t = new BadgeBaseAndLevel(e);
    t.level -= 1;
    return t.badgeId;
  }
  setBadgePointLimit(e, t) {
    this._badgePointLimits.set(e, t);
  }
  requestLocalizationInit() {
    if (!this._localizationInitRequested) {
      this._localizationInitRequested = true;
      this.onLocalizationLoaded ??= (e) => this.handleLocalizationLoaded(e);
      this.onManagerLocalizationFailed ??= (e) => this.handleLocalizationFailed(e);
      this.events.addEventListener?.(LocalizationEventType.LOCALIZATION_LOADED, this.onLocalizationLoaded);
      this.events.addEventListener?.(LocalizationEventType.LOCALIZATION_FAILED, this.onManagerLocalizationFailed);
      super.loadLocalizationFromURL(this.getGameDataHashesUrl(), this.getProperty(HabboProperty.ENVIRONMENT_ID));
    }
  }
  handleAuthenticated(e) {
    this.requestLocalizationInit();
  }
  configureLocalizationLocations() {
    let e = 1;
    for (; this.propertyExists(`localization.${e}`);) {
      let t = this.getProperty(`localization.${e}`);
      let r = this.getProperty(`localization.${e}.code`);
      let a = this.getProperty(`localization.${e}.name`);
      let s = this.getProperty(`localization.${e}.url`);
      this.registerLocalizationDefinition(t, a, s, r);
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
      let r = this.assets.getAssetByName(t);
      if (r != null) {
        this.parseLocalizationData(String(r.content ?? ""));
        r.dispose();
      }
    }
    let e = this.assets.getAssetByName("development_localizations");
    if (e != null) {
      this.assets.removeAsset(e);
    }
  }
  fixBadLocalization(e) {
    return e.replace("${", "$").replace("{", "$").replace("}", "$");
  }
  handleLocalizationFailed(e) {
    this._localizationInitRequested = false;
    Core.crash("Failed loading gamedata hashes", Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION);
  }
  handleLocalizationLoaded(e) {
    this._localizationInitRequested = false;
    this.events.removeEventListener?.(LocalizationEventType.LOCALIZATION_LOADED, this.onLocalizationLoaded);
    this.events.removeEventListener?.(LocalizationEventType.LOCALIZATION_FAILED, this.onManagerLocalizationFailed);
    this.localizationsReady();
  }
  getGameDataHashesUrl() {
    let e = this.getProperty("gamedata.hashes2.url");
    if (e.length > 0) return e;
    let t = this.getProperty("gamedata.hashes.url");
    return t.includes("/gamedata/hashes") && !t.includes("/gamedata/hashes2")
      ? t.replace("/gamedata/hashes", "/gamedata/hashes2")
      : t;
  }
  localizationsReady() {
    this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
  }
};
