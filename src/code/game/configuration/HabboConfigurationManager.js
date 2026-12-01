var HabboConfigurationManager = class HabboConfigurationManager extends Component {
  static {
    __name(this, "HabboConfigurationManager");
  }
  static INTERPOLATION_DEPTH_LIMIT = 3;
  static REPLACE_CHAR = "%";
  static HABBICONS_RESOURCE_NAME = "habbicons";
  static HABBICONS_ASSET_ROOT = "habbicons.asset.root";
  static HABBICONS_ASSET_HASH = "habbicons.asset.hash";
  static HABBICONS_URL = "habbicons.url";
  static HABBICONS_EXTERNAL_HASH = "habbicons.hash";
  static HABBICONS_DEFAULT_ROOT = "https://images.habbo.com/habbicons";
  static IMAGES_HOST_PATTERN = /^\/\/images\.habbo\.com(?:[/:]|$)/i;
  _skipExternalVariables;
  _skipLocalizations;
  _configurationProperties;
  _initialized;
  _readOnlyProperties;
  _useHttps;
  _environmentId;
  _localization;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this.lock();
    this._skipExternalVariables = (t & HabboConfigurationFlags.SKIP_EXTERNAL_VARIABLES) > 0;
    this._skipLocalizations = (t & HabboConfigurationFlags.SKIP_LOCALIZATIONS) > 0;
    this._configurationProperties = new Map();
    this._initialized = false;
    this._readOnlyProperties = new Set();
    this._useHttps = typeof location < "u" && location.protocol === "https:";
    this._environmentId = null;
    this.context.configuration = this;
    this.resetAll();
    let a = this.readStoredEnvironmentId();
    if (a != null && !this.propertyExists(HabboProperty.ENVIRONMENT_ID)) {
      this.updateEnvironmentId(a);
    }
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          this._localization = e;
        },
        false,
        [{ type: FlashEvent.COMPLETE, callback: __name((e) => this.handleLocalizationComplete(e), "callback") }],
      ),
    ]);
  }
  dispose() {
    super.dispose();
  }
  isInitialized() {
    return this._initialized;
  }
  updateEnvironmentId(e) {
    if (e.length !== 0) {
      if (this._environmentId !== e) {
        this._environmentId = e;
        this.storeEnvironmentId(e);
        this.setProperty(HabboProperty.ENVIRONMENT_ID, e);
        AssetLibrary.setCacheNamespace(e);
        this.updateEnvironmentVariables();
      }
      this.initEmbeddedConfigurations();
      this.setDefaults();
    }
  }
  resetAll() {
    this._initialized = false;
    this._configurationProperties = new Map();
    this._readOnlyProperties = new Set();
    this.parseDevelopmentVariables();
    this.parseCommonVariables();
    this.parseLocalizationVariables();
    this.setProperty(HabboProperty.CLIENT_URL, "app:/");
    this.parseArguments();
    this.setDefaults();
    this.updateEnvironmentVariables();
    if (!this.propertyExists(HabboProperty.ENVIRONMENT_ID)) {
      this.initEmbeddedConfigurations();
    }
    if (!this._initialized && this._skipExternalVariables) {
      this.completeInitialization();
    } else {
      if (!this._initialized && this._skipLocalizations) {
        this.initConfigurationDownload();
      }
    }
  }
  propertyExists(e) {
    return this._configurationProperties.has(e);
  }
  getProperty(e, t = null) {
    let r = this._configurationProperties.get(e) ?? "";
    return r.length === 0
      ? ""
      : ((r = this.interpolate(r)),
        r.startsWith("//") &&
          (r = `${this._useHttps || HabboConfigurationManager.IMAGES_HOST_PATTERN.test(r) ? "https:" : "http:"}${r}`),
        (r = this.updateUrlProtocol(r)),
        t != null && (r = this.fillParams(r, t)),
        r);
  }
  setProperty(e, t, r = false, a = false) {
    if (this._readOnlyProperties.has(e) && !r) return;
    false;
    if (e === HabboProperty.ENVIRONMENT_ID) {
      this._environmentId = t;
      AssetLibrary.setCacheNamespace(t);
    }
    let s = t;
    this._configurationProperties.set(e, s);
    if (r) {
      this._readOnlyProperties.add(e);
    }
  }
  getBoolean(e) {
    let t = this._configurationProperties.get(e);
    if (t == null) return false;
    let r = t.toLowerCase();
    return r === "1" || r === "true";
  }
  getInteger(e, t) {
    let r = Number.parseInt(this._configurationProperties.get(e) ?? "", 10);
    return Number.isNaN(r) ? t : r;
  }
  updateUrlProtocol(e) {
    return this._useHttps ? e.replace("http://", "https://").replace(":8090/", ":8443/") : e;
  }
  interpolate(e) {
    if (e == null) return "";
    let t = e;
    let r = /\${([^}]*)}/g;
    for (let a = 0; a < HabboConfigurationManager.INTERPOLATION_DEPTH_LIMIT; a++) {
      let s;
      let o = 0;
      let d = "";
      for (r.lastIndex = 0; (s = r.exec(t)) != null;) {
        let c = s[1] ?? "";
        if (!this.propertyExists(c)) return "";
        d += t.substring(o, s.index);
        d += this.getProperty(c);
        o = s.index + s[0].length;
      }
      d += t.substring(o);
      if (d === t) break;
      t = d;
    }
    return t;
  }
  initConfigurationDownload() {
    this._initialized = false;
    let e =
      this._localization == null
        ? this.getProperty(HabboProperty.EXTERNAL_VARIABLES)
        : `variables_${this._localization.getActiveLocalizationId().toLowerCase()}_${this._localization.getExternalVariablesHash()}`;
    if (e.length === 0) {
      this.onConfigurationError(null);
      return;
    }
    if (this.assets.hasAsset(e)) {
      let a = this.assets.getAssetByName(e);
      if (a != null) {
        this.assets.removeAsset(a)?.dispose();
      }
    }
    let t =
      this._localization == null
        ? e
        : `${this._localization.getExternalVariablesUrl()}/${this._localization.getExternalVariablesHash()}`;
    let r = this.assets.loadAssetFromFile(e, new URLRequest(t), "text/plain");
    r.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.configurationCompleteListener);
    r.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.configurationErrorListener);
  }
  handleLocalizationComplete(e) {
    if (!this._initialized && !this._skipExternalVariables) {
      this.initConfigurationDownload();
    }
  }
  updateEnvironmentVariables() {
    let e = [
      HabboProperty.CONNECTION_INFO_HOST,
      HabboProperty.CONNECTION_INFO_PORT,
      HabboProperty.URL_PREFIX,
      HabboProperty.SITE_URL,
      HabboProperty.DYNAMIC_DOWNLOAD_URL,
      HabboProperty.DYNAMIC_DOWNLOAD_TEMPLATE,
      HabboProperty.FLASH_DYNAMIC_AVATAR_DOWNLOAD_CONFIGURATION,
      HabboProperty.FLASH_DYNAMIC_AVATAR_DOWNLOAD_URL,
      HabboProperty.POCKET_API,
      HabboProperty.WEB_API,
      HabboProperty.FACEBOOK_APPLICATION_ID,
      HabboProperty.WEB_TERMS_OF_SERVICE_LINK,
    ];
    for (let t of e) {
      let r = this._configurationProperties.get(t) ?? "";
      let a = `${t}.${this._environmentId ?? ""}`;
      if (this._configurationProperties.has(a)) {
        let s = this._configurationProperties.get(a) ?? "";
        this._configurationProperties.set(t, s);
      } else if (r.length > 0) {
        this._configurationProperties.set(t, r);
      }
    }
  }
  fillParams(e, t) {
    let r = e;
    for (let [a, s] of t.entries())
      r = r.replaceAll(`${HabboConfigurationManager.REPLACE_CHAR}${a}${HabboConfigurationManager.REPLACE_CHAR}`, s);
    return r;
  }
  parseConfiguration(e, t = false) {
    let r = e.split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    let a = false;
    for (let s of r) {
      if (s.startsWith("#") || s === "") continue;
      let o = s.split("=");
      if (o.length < 2 || o[0]?.length === 0 || o[1]?.length === 0) continue;
      let d = (o.shift() ?? "").trim();
      let c = o.join("=").trim();
      false;
      if (d === "configuration.readonly" && c === "true") {
        a = true;
      }
      this.setProperty(d, c, a);
    }
  }
  initEmbeddedConfigurations() {
    let e = this.readStoredEnvironmentId();
    if (!(e == null || e.length === 0))
      for (let [t, r] of this._configurationProperties.entries()) {
        let a = `.${e}`;
        if (!t.endsWith(a)) continue;
        let s = t.slice(0, -a.length);
        this._configurationProperties.set(s, r);
      }
  }
  get configurationErrorListener() {
    this._configurationErrorListener ??= (e) => this.onConfigurationError(e);
    return this._configurationErrorListener;
  }
  get configurationCompleteListener() {
    this._configurationCompleteListener ??= (e) => this.onConfigurationLoaderComplete(e);
    return this._configurationCompleteListener;
  }
  onConfigurationError(e) {
    let r = e?.status ?? 0;
    HabboWebTools.logEventLog(`external_variables download error ${r}`);
    Core.error(
      `Could not load external variables. Failed to load URL ${this.getProperty(HabboProperty.EXTERNAL_VARIABLES)} HTTP status ${r}. Client startup failed!`,
      true,
      Core.ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES,
    );
  }
  onConfigurationLoaderComplete(e) {
    if (this.disposed) return;
    let t = e.target;
    if (t == null) return;
    let r = t.assetLoader.content;
    let a = "";
    if (r instanceof ByteArray) {
      r.position = 0;
      a = r.readUTFBytes(r.length);
    } else {
      if (r instanceof Uint8Array) {
        a = ByteArray.fromBytesCopy(r).readUTFBytes(r.length);
      } else {
        if (typeof r == "string") {
          a = r;
        }
      }
    }
    if (a.length > 0) {
      this.parseConfiguration(a);
    }
    this.updateHabbiconsAssetRoot();
    let s = this.assets.getAssetByName(t.assetName);
    if (s != null) {
      this.assets.removeAsset(s)?.dispose();
    }
    if (a.length === 0) {
      Core.error(
        `Could not load external variables, got empty data from URL ${this.getProperty(HabboProperty.EXTERNAL_VARIABLES)}. Client startup failed!`,
        false,
        Core.ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES,
      );
    }
    if (!this._initialized) {
      this.dispatchConfigurationLoaded();
    }
  }
  dispatchConfigurationLoaded() {
    this.events.dispatchEvent?.(new FlashEvent(HabboConfigurationEvent.CONFIGURATION_LOADED));
    this.completeInitialization();
  }
  completeInitialization() {
    if (!(this.disposed || this._initialized)) {
      this._initialized = true;
      if (this.locked) {
        this.unlock();
      }
      this.events.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  setDefaults() {
    ErrorReportStorage.addDebugData("Flashvars/host", `Host: ${this.getProperty(HabboProperty.CONNECTION_INFO_HOST)}`);
    ErrorReportStorage.addDebugData("Flashvars/port", `Port: ${this.getProperty(HabboProperty.CONNECTION_INFO_PORT)}`);
    this.setProperty("client.fatal.error.url", "${url.prefix}/flash_client_error");
    this.setProperty("game.center.error.url", "${url.prefix}/log/gameerror");
    this.updateHabbiconsAssetRoot();
  }
  updateHabbiconsAssetRoot() {
    if (this.propertyExists(HabboConfigurationManager.HABBICONS_EXTERNAL_HASH)) {
      let e = this.getProperty(HabboConfigurationManager.HABBICONS_EXTERNAL_HASH);
      if (e != null && e !== "") {
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_HASH, e);
        let t = this.propertyExists(HabboConfigurationManager.HABBICONS_URL)
          ? this.getProperty(HabboConfigurationManager.HABBICONS_URL)
          : HabboConfigurationManager.HABBICONS_DEFAULT_ROOT;
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_ROOT, t);
        return;
      }
    }
    if (this._localization != null) {
      let e = this._localization.getGameDataResourceUrl(HabboConfigurationManager.HABBICONS_RESOURCE_NAME);
      let t = this._localization.getGameDataResourceHash(HabboConfigurationManager.HABBICONS_RESOURCE_NAME);
      if (e != null && e !== "") {
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_ROOT, e);
        if (t != null && t !== "") {
          this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_HASH, t);
        }
        return;
      }
    }
    if (this.propertyExists(HabboConfigurationManager.HABBICONS_ASSET_HASH)) {
      this.setProperty(
        HabboConfigurationManager.HABBICONS_ASSET_ROOT,
        HabboConfigurationManager.HABBICONS_DEFAULT_ROOT,
      );
    }
  }
  parseDevelopmentVariables() {}
  parseCommonVariables() {
    this.parseConfigurationAsset("common_configuration");
  }
  parseLocalizationVariables() {
    this.parseConfigurationAsset("localization_configuration");
  }
  parseConfigurationAsset(e, t = false) {
    let r = this.assets.getAssetByName(e);
    if (r == null) return;
    let a = r.content;
    this.parseConfiguration(typeof a == "string" ? a : String(a), t);
  }
  parseArguments() {
    let e = this.context;
    for (let [t, r] of e.arguments.entries()) {
      let a = String(t).replaceAll("_", ".");
      let s = String(r ?? "");
      this.setProperty(a, s);
      if (this._environmentId == null && a === HabboProperty.ENVIRONMENT_ID) {
        this._environmentId = s;
      }
    }
    e.clearArguments();
  }
  readStoredEnvironmentId() {
    let t = this.context.readStringFromProxy(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT);
    return t == null || t.length === 0 ? null : t;
  }
  storeEnvironmentId(e) {
    this.context.writeStringToProxy(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, e);
  }
};
