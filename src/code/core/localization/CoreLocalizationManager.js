var CoreLocalizationManager = class CoreLocalizationManager extends Component {
  static {
    __name(this, "CoreLocalizationManager");
  }
  static INTERPOLATION_DEPTH_LIMIT = 3;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._localizations ??= new globalThis.Map();
    this._localizationDefinitions ??= new HabboMap();
    this._activeLocalizationDefinitionId ??= "";
    this._nonExistingKeys ??= null;
    this._acceptEmptyMap ??= new HabboMap();
    this._activeEnvironmentId ??= "";
    this._gameDataResources ??= null;
  }
  initComponent() {
    this._localizations ??= new globalThis.Map();
    this._localizationDefinitions ??= new HabboMap();
    this._activeLocalizationDefinitionId ??= "";
    this._nonExistingKeys ??= null;
    this._acceptEmptyMap ??= new HabboMap();
    this._activeEnvironmentId ??= "";
    this._gameDataResources ??= null;
  }
  dispose() {
    this._localizations = null;
    this._localizationDefinitions?.dispose();
    this._localizationDefinitions = null;
    this._nonExistingKeys = null;
    this._acceptEmptyMap?.dispose();
    this._acceptEmptyMap = null;
    super.dispose();
  }
  registerLocalizationDefinition(e, t, r, a) {
    let s = this._localizationDefinitions?.getProperty(e) ?? null;
    if (s == null && this._localizationDefinitions != null) {
      s = new LocalizationDefinition(a, t, r);
      this._localizationDefinitions.setProperty(e, s);
    }
  }
  activateLocalizationDefinition(e) {
    let t = this._localizationDefinitions?.getProperty(e) ?? null;
    return t == null
      ? false
      : ((this._activeLocalizationDefinitionId = e), this.loadLocalizationFromURL(t.url, t.languageCode), true);
  }
  getGameDataResources() {
    return this._gameDataResources;
  }
  getLocalizationDefinitions() {
    return this._localizationDefinitions;
  }
  getLocalizationDefinition(e) {
    return this._localizationDefinitions?.getProperty(e) ?? null;
  }
  getActiveLocalizationId() {
    return this._activeEnvironmentId;
  }
  getActiveLocalizationDefinition() {
    return this.getLocalizationDefinition(this._activeLocalizationDefinitionId);
  }
  loadLocalizationFromURL(e, t, r = false) {
    if (!e) {
      this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
      return;
    }
    let a = new URLLoader(new URLRequest(e));
    a.addEventListener(FlashEvent.COMPLETE, (s) => {
      let o = String(s.currentTarget.data ?? "");
      if (!o) {
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
        return;
      }
      try {
        let d = GameDataResources.parse(o);
        if (!d.isValid()) {
          this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
          return;
        }
        this._gameDataResources = d;
        let c = `localization_${t.toLowerCase()}_${d.getExternalTextsHash()}`;
        if (this.assets.getAssetByName(c) != null && t === this._activeEnvironmentId) {
          this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_LOADED));
          return;
        }
        this._activeEnvironmentId = t;
        this._acceptEmptyMap?.remove(c);
        this._acceptEmptyMap?.add(c, r);
        let l = `${d.getExternalTextsUrl()}/${d.getExternalTextsHash()}`;
        let b = this.assets.loadAssetFromFile(c, new URLRequest(l), "text/plain");
        b.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onLocalizationReady);
        b.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onLocalizationLoadFailed);
      } catch {
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
      }
    });
    a.addEventListener(FlashErrorEvent.ERROR, () => {
      this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
    });
    a.addEventListener(IOErrorEvent.IO_ERROR, () => {
      this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
    });
  }
  hasLocalization(e) {
    return this._localizations?.has(e) ?? false;
  }
  getLocalization(e, t = "") {
    let r = this._localizations?.get(e) ?? null;
    return r == null ? (this._nonExistingKeys?.push(e), t) : (r.value ?? t);
  }
  updateLocalization(e, t) {
    let r = this._localizations?.get(e) ?? null;
    if (r == null) {
      r = new Localization(this, e, t);
      this._localizations?.set(e, r);
    } else {
      r.setValue(t);
    }
  }
  registerListener(e, t) {
    let r = this._localizations?.get(e) ?? null;
    if (r == null) {
      this._nonExistingKeys?.push(e);
      r = new Localization(this, e, e);
      this._localizations?.set(e, r);
    }
    r.registerListener(t);
    return true;
  }
  removeListener(e, t) {
    this._localizations?.get(e)?.removeListener(t);
    return true;
  }
  registerParameter(e, t, r, a = "%") {
    let s = this._localizations?.get(e) ?? null;
    if (s == null) {
      s = new Localization(this, e, e);
      this._localizations?.set(e, s);
    }
    s.registerParameter(t, r, a);
    return s.value;
  }
  getLocalizationRaw(e) {
    return this._localizations?.get(e) ?? null;
  }
  getKeys() {
    return [...(this._localizations?.keys() ?? [])];
  }
  printNonExistingKeys() {
    this._nonExistingKeys != null;
  }
  interpolate(e) {
    let t = /\${([^}]*)}/g;
    for (let r = 0; r < CoreLocalizationManager.INTERPOLATION_DEPTH_LIMIT; r++) {
      let a = t.exec(e);
      if (a == null) return e;
      let s = 0;
      for (let o = 1; o < a.length; o += 1) {
        let d = this._localizations?.get(a[o]) ?? null;
        if (d != null) {
          s += 1;
          e = e.replace(`\${${a[o]}}`, d.value ?? "");
        }
      }
      if (s === 0) break;
    }
    return super.interpolate(e);
  }
  onLocalizationReady = __name((e) => {
    let t = e.target;
    if (t == null) return;
    let r = t.assetName;
    let a = "";
    let s = t.assetLoader.content;
    if (s instanceof ByteArray) {
      s.position = 0;
      a = s.readUTFBytes(s.length);
    } else {
      a = String(s ?? "");
    }
    let o = this.assets.getAssetByName(r);
    if (o != null) {
      this.assets.removeAsset(o)?.dispose();
    }
    let d = this._acceptEmptyMap?.getValue(r) ?? false;
    if (!CoreLocalizationManager.validateLocalizationData(a, d)) {
      this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
      return;
    }
    this.parseLocalizationData(a);
    this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_LOADED));
  }, "onLocalizationReady");
  onLocalizationLoadFailed = __name((e) => {
    let r = e.target.assetLoader.url ?? "";
    let a = this.assets.loadAssetFromFile(r, new URLRequest(r), "text/plain");
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onLocalizationReady);
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onLocalizationRetryFailed);
  }, "onLocalizationLoadFailed");
  onLocalizationRetryFailed = __name((e) => {
    let t = e.target;
    ErrorReportStorage.addDebugData("Localization name", t.assetName);
    ErrorReportStorage.addDebugData("Localization url", t.assetLoader.url ?? "");
    ErrorReportStorage.addDebugData("Localization error", `Code: ${t.assetLoader.errorCode}`);
  }, "onLocalizationRetryFailed");
  updateAllListeners() {
    for (let e of this._localizations?.values() ?? []) e.updateListeners();
  }
  parseLocalizationData(e) {
    if (e == null) return null;
    let t = new globalThis.Map();
    let r = e.length;
    let a = 0;
    for (; a <= r;) {
      let s = a;
      for (; s < r;) {
        let d = e.charCodeAt(s);
        if (d === 10 || d === 13) break;
        s += 1;
      }
      let o = e.slice(a, s);
      if (o.charAt(0) !== "#") {
        let d = o.indexOf("=");
        if (d > 0) {
          let c = o.slice(0, d).trim();
          if (c.length > 0) {
            let f = o
              .slice(d + 1)
              .trim()
              .replace(
                /\\n/g,
                `
`,
              );
            if (f.length > 0) {
              this.updateLocalization(c, f);
              t.set(c, f);
            }
          }
        }
      }
      if (s >= r) break;
      if (e.charCodeAt(s) === 13 && e.charCodeAt(s + 1) === 10) {
        a = s + 2;
        continue;
      }
      a = s + 1;
    }
    this.updateAllListeners();
    return t;
  }
  static validateLocalizationData(e, t) {
    return e == null || (e.length === 0 && !t) ? false : !e.includes("<!DOCTYPE html");
  }
};
