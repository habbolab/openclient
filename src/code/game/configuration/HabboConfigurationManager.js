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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this.lock();
    this._skipExternalVariables = (flags & HabboConfigurationFlags.SKIP_EXTERNAL_VARIABLES) > 0;
    this._skipLocalizations = (flags & HabboConfigurationFlags.SKIP_LOCALIZATIONS) > 0;
    this._configurationProperties = new Map();
    this._initialized = false;
    this._readOnlyProperties = new Set();
    this._useHttps = typeof location < "u" && location.protocol === "https:";
    this._environmentId = null;
    this.context.configuration = this;
    this.resetAll();
    let storedEnvironmentId = this.readStoredEnvironmentId();
    if (storedEnvironmentId != null && !this.propertyExists(HabboProperty.ENVIRONMENT_ID)) {
      this.updateEnvironmentId(storedEnvironmentId);
    }
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localization) => {
          this._localization = localization;
        },
        false,
        [
          {
            type: FlashEvent.COMPLETE,
            callback: __name((event) => this.handleLocalizationComplete(event), "callback"),
          },
        ],
      ),
    ]);
  }
  dispose() {
    super.dispose();
  }
  isInitialized() {
    return this._initialized;
  }
  updateEnvironmentId(environmentId) {
    if (environmentId.length !== 0) {
      if (this._environmentId !== environmentId) {
        this._environmentId = environmentId;
        this.storeEnvironmentId(environmentId);
        this.setProperty(HabboProperty.ENVIRONMENT_ID, environmentId);
        AssetLibrary.setCacheNamespace(environmentId);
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
  propertyExists(key) {
    return this._configurationProperties.has(key);
  }
  getProperty(key, params = null) {
    let value = this._configurationProperties.get(key) ?? "";
    return value.length === 0
      ? ""
      : ((value = this.interpolate(value)),
        value.startsWith("//") &&
          (value = `${this._useHttps || HabboConfigurationManager.IMAGES_HOST_PATTERN.test(value) ? "https:" : "http:"}${value}`),
        (value = this.updateUrlProtocol(value)),
        params != null && (value = this.fillParams(value, params)),
        value);
  }
  setProperty(key, environmentId, readOnly = false, a = false) {
    if (this._readOnlyProperties.has(key) && !readOnly) return;
    false;
    if (key === HabboProperty.ENVIRONMENT_ID) {
      this._environmentId = environmentId;
      AssetLibrary.setCacheNamespace(environmentId);
    }
    let value = environmentId;
    this._configurationProperties.set(key, value);
    if (readOnly) {
      this._readOnlyProperties.add(key);
    }
  }
  getBoolean(key) {
    let value = this._configurationProperties.get(key);
    if (value == null) return false;
    let lowered = value.toLowerCase();
    return lowered === "1" || lowered === "true";
  }
  getInteger(key, defaultValue) {
    let parsed = Number.parseInt(this._configurationProperties.get(key) ?? "", 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  updateUrlProtocol(url) {
    return this._useHttps ? url.replace("http://", "https://").replace(":8090/", ":8443/") : url;
  }
  interpolate(text) {
    if (text == null) return "";
    let current = text;
    let pattern = /\${([^}]*)}/g;
    for (let depth = 0; depth < HabboConfigurationManager.INTERPOLATION_DEPTH_LIMIT; depth++) {
      let match;
      let lastIndex = 0;
      let result = "";
      for (pattern.lastIndex = 0; (match = pattern.exec(current)) != null;) {
        let propertyName = match[1] ?? "";
        if (!this.propertyExists(propertyName)) return "";
        result += current.substring(lastIndex, match.index);
        result += this.getProperty(propertyName);
        lastIndex = match.index + match[0].length;
      }
      result += current.substring(lastIndex);
      if (result === current) break;
      current = result;
    }
    return current;
  }
  initConfigurationDownload() {
    this._initialized = false;
    let assetName =
      this._localization == null
        ? this.getProperty(HabboProperty.EXTERNAL_VARIABLES)
        : `variables_${this._localization.getActiveLocalizationId().toLowerCase()}_${this._localization.getExternalVariablesHash()}`;
    if (assetName.length === 0) {
      this.onConfigurationError(null);
      return;
    }
    if (this.assets.hasAsset(assetName)) {
      let assetByName = this.assets.getAssetByName(assetName);
      if (assetByName != null) {
        this.assets.removeAsset(assetByName)?.dispose();
      }
    }
    let url =
      this._localization == null
        ? assetName
        : `${this._localization.getExternalVariablesUrl()}/${this._localization.getExternalVariablesHash()}`;
    let assetFromFile = this.assets.loadAssetFromFile(assetName, new URLRequest(url), "text/plain");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.configurationCompleteListener);
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.configurationErrorListener);
  }
  handleLocalizationComplete(event) {
    if (!this._initialized && !this._skipExternalVariables) {
      this.initConfigurationDownload();
    }
  }
  updateEnvironmentVariables() {
    let keys = [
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
    for (let key of keys) {
      let defaultValue = this._configurationProperties.get(key) ?? "";
      let environmentKey = `${key}.${this._environmentId ?? ""}`;
      if (this._configurationProperties.has(environmentKey)) {
        let environmentValue = this._configurationProperties.get(environmentKey) ?? "";
        this._configurationProperties.set(key, environmentValue);
      } else if (defaultValue.length > 0) {
        this._configurationProperties.set(key, defaultValue);
      }
    }
  }
  fillParams(text, params) {
    let result = text;
    for (let [name, value] of params.entries())
      result = result.replaceAll(
        `${HabboConfigurationManager.REPLACE_CHAR}${name}${HabboConfigurationManager.REPLACE_CHAR}`,
        value,
      );
    return result;
  }
  parseConfiguration(text, t = false) {
    let lines = text.split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    let readOnly = false;
    for (let line of lines) {
      if (line.startsWith("#") || line === "") continue;
      let parts = line.split("=");
      if (parts.length < 2 || parts[0]?.length === 0 || parts[1]?.length === 0) continue;
      let name = (parts.shift() ?? "").trim();
      let value = parts.join("=").trim();
      false;
      if (name === "configuration.readonly" && value === "true") {
        readOnly = true;
      }
      this.setProperty(name, value, readOnly);
    }
  }
  initEmbeddedConfigurations() {
    let environmentId = this.readStoredEnvironmentId();
    if (!(environmentId == null || environmentId.length === 0))
      for (let [key, value] of this._configurationProperties.entries()) {
        let suffix = `.${environmentId}`;
        if (!key.endsWith(suffix)) continue;
        let baseKey = key.slice(0, -suffix.length);
        this._configurationProperties.set(baseKey, value);
      }
  }
  get configurationErrorListener() {
    this._configurationErrorListener ??= (event) => this.onConfigurationError(event);
    return this._configurationErrorListener;
  }
  get configurationCompleteListener() {
    this._configurationCompleteListener ??= (event) => this.onConfigurationLoaderComplete(event);
    return this._configurationCompleteListener;
  }
  onConfigurationError(event) {
    let status = event?.status ?? 0;
    HabboWebTools.logEventLog(`external_variables download error ${status}`);
    Core.error(
      `Could not load external variables. Failed to load URL ${this.getProperty(HabboProperty.EXTERNAL_VARIABLES)} HTTP status ${status}. Client startup failed!`,
      true,
      Core.ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES,
    );
  }
  onConfigurationLoaderComplete(event) {
    if (this.disposed) return;
    let target = event.target;
    if (target == null) return;
    let content = target.assetLoader.content;
    let text = "";
    if (content instanceof ByteArray) {
      content.position = 0;
      text = content.readUTFBytes(content.length);
    } else {
      if (content instanceof Uint8Array) {
        text = ByteArray.fromBytesCopy(content).readUTFBytes(content.length);
      } else {
        if (typeof content == "string") {
          text = content;
        }
      }
    }
    if (text.length > 0) {
      this.parseConfiguration(text);
    }
    this.updateHabbiconsAssetRoot();
    let assetByName = this.assets.getAssetByName(target.assetName);
    if (assetByName != null) {
      this.assets.removeAsset(assetByName)?.dispose();
    }
    if (text.length === 0) {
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
      let property = this.getProperty(HabboConfigurationManager.HABBICONS_EXTERNAL_HASH);
      if (property != null && property !== "") {
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_HASH, property);
        let assetRoot = this.propertyExists(HabboConfigurationManager.HABBICONS_URL)
          ? this.getProperty(HabboConfigurationManager.HABBICONS_URL)
          : HabboConfigurationManager.HABBICONS_DEFAULT_ROOT;
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_ROOT, assetRoot);
        return;
      }
    }
    if (this._localization != null) {
      let gameDataResourceUrl = this._localization.getGameDataResourceUrl(
        HabboConfigurationManager.HABBICONS_RESOURCE_NAME,
      );
      let gameDataResourceHash = this._localization.getGameDataResourceHash(
        HabboConfigurationManager.HABBICONS_RESOURCE_NAME,
      );
      if (gameDataResourceUrl != null && gameDataResourceUrl !== "") {
        this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_ROOT, gameDataResourceUrl);
        if (gameDataResourceHash != null && gameDataResourceHash !== "") {
          this.setProperty(HabboConfigurationManager.HABBICONS_ASSET_HASH, gameDataResourceHash);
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
  parseConfigurationAsset(assetName, t = false) {
    let assetByName = this.assets.getAssetByName(assetName);
    if (assetByName == null) return;
    let content = assetByName.content;
    this.parseConfiguration(typeof content == "string" ? content : String(content), t);
  }
  parseArguments() {
    let context = this.context;
    for (let [argumentName, argumentValue] of context.arguments.entries()) {
      let propertyName = String(argumentName).replaceAll("_", ".");
      let propertyValue = String(argumentValue ?? "");
      this.setProperty(propertyName, propertyValue);
      if (this._environmentId == null && propertyName === HabboProperty.ENVIRONMENT_ID) {
        this._environmentId = propertyValue;
      }
    }
    context.clearArguments();
  }
  readStoredEnvironmentId() {
    let environmentId = this.context.readStringFromProxy(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT);
    return environmentId == null || environmentId.length === 0 ? null : environmentId;
  }
  storeEnvironmentId(environmentId) {
    this.context.writeStringToProxy(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, environmentId);
  }
};
