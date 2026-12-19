var CoreLocalizationManager = class CoreLocalizationManager extends Component {
  static {
    __name(this, "CoreLocalizationManager");
  }
  _rf32b138476ed91 = null;
  _rd9885c21859e6c = null;
  _ra3f4ef8c34b432 = null;
  _rbfa8ff060207cf = 0;
  static INTERPOLATION_DEPTH_LIMIT = 3;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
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
  registerLocalizationDefinition(e, t, r, a) {
    let s = this._localizationDefinitions?.getProperty(e) ?? null;
    if (s == null && this._localizationDefinitions != null) {
      s = new LocalizationDefinition(a, t, r);
      this._localizationDefinitions.setProperty(e, s);
    }
  }
  activateLocalizationDefinition(e) {
    let t = this._localizationDefinitions?.getProperty(e) ?? null;
    return t == null ? false : (this.loadLocalizationFromURL(t.url, t.languageCode, false, e), true);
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
    return this._acceptEmptyMap;
  }
  getActiveLocalizationDefinition() {
    return this.getLocalizationDefinition(this._activeLocalizationDefinitionId);
  }
  _r199f2e8da05a52() {
    return this._rf32b138476ed91;
  }
  loadLocalizationFromURL(e, t, r = false, a = "") {
    let s = ++this._rbfa8ff060207cf;
    let o = __name(() => !this.disposed && s === this._rbfa8ff060207cf, "_ic81c806dd56643");
    let d = __name(() => {
      if (o()) {
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_FAILED));
      }
    }, "_i266ab50e913e63");
    if (!e) {
      d();
      return;
    }
    let c = __name((b) => {
      let _ = __name((u) => {
        if (!o()) return;
        if (!CoreLocalizationManager.validateLocalizationData(u, r)) {
          d();
          return;
        }
        this._acceptEmptyMap = t;
        this._activeLocalizationDefinitionId = a;
        this._rf32b138476ed91 = b;
        if (a === "") {
          this._gameDataResources = b;
        }
        let p = this.parseLocalizationData(u);
        if (a === "") {
          this._ra3f4ef8c34b432 = p;
        }
        this._rd9885c21859e6c = a === "" ? null : p;
        this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LOCALIZATION_LOADED));
        if (a !== "" && o()) {
          this.events.dispatchEvent?.(new FlashEvent(LocalizationEventType.LANGUAGE_CHANGED));
        }
      }, "finishLoad");
      try {
        let u = `${b.getExternalTextsUrl()}/${b.getExternalTextsHash()}`;
        this.onLocalizationReady(u, o, _, d);
      } catch {
        d();
      }
    }, "_ic2f30c3f112d9c");
    let f = __name((b, _) => {
      let u = new URLLoader();
      u.addEventListener(FlashEvent.COMPLETE, () => {
        if (!o()) return;
        let p;
        try {
          p = GameDataResources.parse(String(u.data ?? ""));
        } catch {
          _();
          return;
        }
        if (p.isValid()) {
          c(p);
        } else {
          _();
        }
      });
      u.addEventListener(IOErrorEvent.IO_ERROR, () => {
        if (o()) {
          _();
        }
      });
      u.load(new URLRequest(b));
    }, "_i1f93d2f765bf37");
    let l = a === "" ? e : e.replace(/\/gamedata\/hashes(?=[?#]|$)/, "/gamedata/hashes2");
    if (l === e) {
      f(e, d);
    } else {
      f(l, () => f(e, d));
    }
  }
  hasLocalization(e) {
    return this._localizations?.has(e) ?? false;
  }
  getLocalization(e, t = "") {
    let r = this._localizations?.get(e) ?? null;
    return r == null ? (this._nonExistingKeys?.push(e), t) : (r.value ?? t);
  }
  _r3d86b014dec240(e, t) {
    return this._rd9885c21859e6c == null ? this.getLocalization(e, t) : (this._rd9885c21859e6c.get(e) ?? t);
  }
  _r003f477508e8e2(e, t = "") {
    return this._ra3f4ef8c34b432?.get(e) ?? t;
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
  onLocalizationReady(e, t, r, a, s = true) {
    let o = `localization_${e}`;
    let d = this.assets.loadAssetFromFile(o, new URLRequest(e), "text/plain");
    d.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, () => {
      if (this.disposed) return;
      let c = this.assets.getAssetByName(o);
      if (c != null) {
        this.assets.removeAsset(c)?.dispose();
      }
      if (!t()) return;
      let f = d.assetLoader.content;
      if (f instanceof ByteArray) {
        f.position = 0;
        r(f.readUTFBytes(f.length));
      } else {
        r(String(f ?? ""));
      }
    });
    d.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, () => {
      if (t()) {
        if (s) {
          queueMicrotask(() => {
            if (t()) {
              this.onLocalizationReady(e, t, r, a, false);
            }
          });
          return;
        }
        ErrorReportStorage.addDebugData("Localization name", d.assetName);
        ErrorReportStorage.addDebugData("Localization url", e);
        ErrorReportStorage.addDebugData("Localization error", `Code: ${d.assetLoader.errorCode}`);
        a();
      }
    });
  }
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
