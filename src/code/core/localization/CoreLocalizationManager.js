var CoreLocalizationManager = class CoreLocalizationManager extends Component {
  static {
    __name(this, "CoreLocalizationManager");
  }
  _rf32b138476ed91 = null;
  _rd9885c21859e6c = null;
  _ra3f4ef8c34b432 = null;
  _rbfa8ff060207cf = 0;
  static INTERPOLATION_DEPTH_LIMIT = 3;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._localizations ??= new globalThis.Map();
    this._localizationDefinitions ??= new HabboMap();
    this._activeLocalizationDefinitionId ??= "";
    this._nonExistingKeys ??= null;
    this._acceptEmptyMap ??= "";
    this._gameDataResources ??= null;
  }
  initComponent() {
    this._localizations ??= new globalThis.Map();
    this._localizationDefinitions ??= new HabboMap();
    this._activeLocalizationDefinitionId ??= "";
    this._nonExistingKeys ??= null;
    this._acceptEmptyMap ??= "";
    this._gameDataResources ??= null;
  }
  dispose() {
    this._localizations = null;
    this._localizationDefinitions?.dispose();
    this._localizationDefinitions = null;
    this._nonExistingKeys = null;
    this._rf32b138476ed91 = null;
    this._rd9885c21859e6c = null;
    this._ra3f4ef8c34b432 = null;
    super.dispose();
  }
  registerLocalizationDefinition(definitionId, name, url, localeId) {
    let definition = this._localizationDefinitions?.getProperty(definitionId) ?? null;
    if (definition == null && this._localizationDefinitions != null) {
      definition = new LocalizationDefinition(localeId, name, url);
      this._localizationDefinitions.setProperty(definitionId, definition);
    }
  }
  activateLocalizationDefinition(definitionId) {
    let property = this._localizationDefinitions?.getProperty(definitionId) ?? null;
    return property == null
      ? false
      : (this.loadLocalizationFromURL(property.url, property.languageCode, false, definitionId), true);
  }
  getGameDataResources() {
    return this._gameDataResources;
  }
  getLocalizationDefinitions() {
    return this._localizationDefinitions;
  }
  getLocalizationDefinition(definitionId) {
    return this._localizationDefinitions?.getProperty(definitionId) ?? null;
  }
  getActiveLocalizationId() {
    return this._acceptEmptyMap;
  }
  getActiveLocalizationDefinition() {
    return this.getLocalizationDefinition(this._activeLocalizationDefinitionId);
  }
  _r199f2e8da05a52() {
    return this._rf32b138476ed91;
  }
  loadLocalizationFromURL(hashesUrl, acceptEmptyMap, acceptEmpty = false, activeLocalizationDefinitionId = "") {
    let requestId = ++this._rbfa8ff060207cf;
    let isCurrent = __name(() => !this.disposed && requestId === this._rbfa8ff060207cf, "_ic81c806dd56643");
    let onFailed = __name(() => {
      if (isCurrent()) {
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
      }
    }, "_i266ab50e913e63");
    if (!hashesUrl) {
      onFailed();
      return;
    }
    let onResourcesLoaded = __name((resources) => {
      let finishLoad = __name((data) => {
        if (!isCurrent()) return;
        if (!CoreLocalizationManager.validateLocalizationData(data, acceptEmpty)) {
          onFailed();
          return;
        }
        this._acceptEmptyMap = acceptEmptyMap;
        this._activeLocalizationDefinitionId = activeLocalizationDefinitionId;
        this._rf32b138476ed91 = resources;
        if (activeLocalizationDefinitionId === "") {
          this._gameDataResources = resources;
        }
        let parsedLocalizations = this.parseLocalizationData(data);
        if (activeLocalizationDefinitionId === "") {
          this._ra3f4ef8c34b432 = parsedLocalizations;
        }
        this._rd9885c21859e6c = activeLocalizationDefinitionId === "" ? null : parsedLocalizations;
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_LOADED));
        if (activeLocalizationDefinitionId !== "" && isCurrent()) {
          this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LANGUAGE_CHANGED));
        }
      }, "finishLoad");
      try {
        let textsUrl = `${resources.getExternalTextsUrl()}/${resources.getExternalTextsHash()}`;
        this.onLocalizationReady(textsUrl, isCurrent, finishLoad, onFailed);
      } catch {
        onFailed();
      }
    }, "_ic2f30c3f112d9c");
    let fetchResources = __name((url, onFail) => {
      let urlLoader = new URLLoader();
      urlLoader.addEventListener(FlashEvent.COMPLETE, () => {
        if (!isCurrent()) return;
        let gameDataResources;
        try {
          gameDataResources = GameDataResources.parse(String(urlLoader.data ?? ""));
        } catch {
          onFail();
          return;
        }
        if (gameDataResources.isValid()) {
          onResourcesLoaded(gameDataResources);
        } else {
          onFail();
        }
      });
      urlLoader.addEventListener(IOErrorEvent.IO_ERROR, () => {
        if (isCurrent()) {
          onFail();
        }
      });
      urlLoader.load(new URLRequest(url));
    }, "_i1f93d2f765bf37");
    let requestUrl =
      activeLocalizationDefinitionId === ""
        ? hashesUrl
        : hashesUrl.replace(/\/gamedata\/hashes(?=[?#]|$)/, "/gamedata/hashes2");
    if (requestUrl === hashesUrl) {
      fetchResources(hashesUrl, onFailed);
    } else {
      fetchResources(requestUrl, () => fetchResources(hashesUrl, onFailed));
    }
  }
  hasLocalization(key) {
    return this._localizations?.has(key) ?? false;
  }
  getLocalization(key, defaultValue = "") {
    let localization = this._localizations?.get(key) ?? null;
    return localization == null
      ? (this._nonExistingKeys?.push(key), defaultValue)
      : (localization.value ?? defaultValue);
  }
  _r3d86b014dec240(key, defaultValue) {
    return this._rd9885c21859e6c == null
      ? this.getLocalization(key, defaultValue)
      : (this._rd9885c21859e6c.get(key) ?? defaultValue);
  }
  _r003f477508e8e2(key, defaultValue = "") {
    return this._ra3f4ef8c34b432?.get(key) ?? defaultValue;
  }
  updateLocalization(key, value) {
    let localization = this._localizations?.get(key) ?? null;
    if (localization == null) {
      localization = new Localization(this, key, value);
      this._localizations?.set(key, localization);
    } else {
      localization.setValue(value);
    }
  }
  registerListener(key, localizable) {
    let localization = this._localizations?.get(key) ?? null;
    if (localization == null) {
      this._nonExistingKeys?.push(key);
      localization = new Localization(this, key, key);
      this._localizations?.set(key, localization);
    }
    localization.registerListener(localizable);
    return true;
  }
  removeListener(key, localizable) {
    this._localizations?.get(key)?.removeListener(localizable);
    return true;
  }
  registerParameter(key, parameterName, value, id = "%") {
    let localization = this._localizations?.get(key) ?? null;
    if (localization == null) {
      localization = new Localization(this, key, key);
      this._localizations?.set(key, localization);
    }
    localization.registerParameter(parameterName, value, id);
    return localization.value;
  }
  getLocalizationRaw(key) {
    return this._localizations?.get(key) ?? null;
  }
  getKeys() {
    return [...(this._localizations?.keys() ?? [])];
  }
  printNonExistingKeys() {
    this._nonExistingKeys != null;
  }
  interpolate(text) {
    let placeholderPattern = /\${([^}]*)}/g;
    for (let i = 0; i < CoreLocalizationManager.INTERPOLATION_DEPTH_LIMIT; i++) {
      let match = placeholderPattern.exec(text);
      if (match == null) return text;
      let replacedCount = 0;
      for (let j = 1; j < match.length; j += 1) {
        let localization = this._localizations?.get(match[j]) ?? null;
        if (localization != null) {
          replacedCount += 1;
          text = text.replace(`\${${match[j]}}`, localization.value ?? "");
        }
      }
      if (replacedCount === 0) break;
    }
    return super.interpolate(text);
  }
  onLocalizationReady(url, isCurrent, onLoaded, onFailed, canRetry = true) {
    let assetName = `localization_${url}`;
    let assetFromFile = this.assets.loadAssetFromFile(assetName, new URLRequest(url), "text/plain");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, () => {
      if (this.disposed) return;
      let assetByName = this.assets.getAssetByName(assetName);
      if (assetByName != null) {
        this.assets.removeAsset(assetByName)?.dispose();
      }
      if (!isCurrent()) return;
      let content = assetFromFile.assetLoader.content;
      if (content instanceof ByteArray) {
        content.position = 0;
        onLoaded(content.readUTFBytes(content.length));
      } else {
        onLoaded(String(content ?? ""));
      }
    });
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, () => {
      if (isCurrent()) {
        if (canRetry) {
          queueMicrotask(() => {
            if (isCurrent()) {
              this.onLocalizationReady(url, isCurrent, onLoaded, onFailed, false);
            }
          });
          return;
        }
        ErrorReportStorage.addDebugData("Localization name", assetFromFile.assetName);
        ErrorReportStorage.addDebugData("Localization url", url);
        ErrorReportStorage.addDebugData("Localization error", `Code: ${assetFromFile.assetLoader.errorCode}`);
        onFailed();
      }
    });
  }
  updateAllListeners() {
    for (let localization of this._localizations?.values() ?? []) localization.updateListeners();
  }
  parseLocalizationData(data) {
    if (data == null) return null;
    let localizations = new globalThis.Map();
    let length = data.length;
    let lineStart = 0;
    for (; lineStart <= length;) {
      let lineEnd = lineStart;
      for (; lineEnd < length;) {
        let charCode = data.charCodeAt(lineEnd);
        if (charCode === 10 || charCode === 13) break;
        lineEnd += 1;
      }
      let line = data.slice(lineStart, lineEnd);
      if (line.charAt(0) !== "#") {
        let index = line.indexOf("=");
        if (index > 0) {
          let key = line.slice(0, index).trim();
          if (key.length > 0) {
            let value = line
              .slice(index + 1)
              .trim()
              .replace(
                /\\n/g,
                `
`,
              );
            if (value.length > 0) {
              this.updateLocalization(key, value);
              localizations.set(key, value);
            }
          }
        }
      }
      if (lineEnd >= length) break;
      if (data.charCodeAt(lineEnd) === 13 && data.charCodeAt(lineEnd + 1) === 10) {
        lineStart = lineEnd + 2;
        continue;
      }
      lineStart = lineEnd + 1;
    }
    this.updateAllListeners();
    return localizations;
  }
  static validateLocalizationData(data, acceptEmpty) {
    return data == null || (data.length === 0 && !acceptEmpty) ? false : !data.includes("<!DOCTYPE html");
  }
};
