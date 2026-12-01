var AssetAliasCollection = class {
  static {
    __name(this, "AssetAliasCollection");
  }
  _assets;
  _aliases = new Map();
  _avatarRenderManager;
  _missingAssetNames = {};
  constructor(e, t) {
    this._avatarRenderManager = e;
    this._assets = t;
  }
  dispose() {
    this._assets = null;
    this._aliases.clear();
  }
  reset() {
    this._missingAssetNames = {};
    this.init();
  }
  onAvatarAssetsLibraryReady(e) {
    let t = this._assets?.getAssetLibraryByPartialUrl(`/${e}.swf`);
    if (t == null) return;
    let r = t.manifest;
    for (let a of getXmlDescendants(r, "alias")) {
      let s = a.getAttribute("name") ?? "";
      this._aliases.set(s, new AssetAlias(a));
    }
  }
  init() {
    let e = this._assets?.getManifests() ?? [];
    for (let t of e)
      for (let r of getXmlDescendants(t, "alias")) {
        let a = r.getAttribute("name") ?? "";
        this._aliases.set(a, new AssetAlias(r));
      }
  }
  addAlias(e, t, r = false, a = false) {
    let s = new DOMParser().parseFromString(
      `<alias name="${e}" link="${t}" fliph="${r ? 1 : 0}" flipv="${a ? 1 : 0}" />`,
      "text/xml",
    ).documentElement;
    this._aliases.set(e, new AssetAlias(s));
  }
  hasAlias(e) {
    return this._aliases.has(e);
  }
  getAssetName(e) {
    let t = e;
    let r = 5;
    for (; this.hasAlias(t) && r >= 0;) {
      t = this._aliases.get(t)?.link ?? t;
      r--;
    }
    return t;
  }
  getAssetByName(e) {
    let t = this.getAssetName(e);
    if (this._missingAssetNames[t]) return null;
    let r = this._assets?.getAssetByName(t) ?? null;
    if (r == null && !this._missingAssetNames[t]) {
      this._avatarRenderManager?.events?.dispatchEvent?.(new AvatarRenderAssetErrorEvent(t));
      this._missingAssetNames[t] = true;
    }
    return r;
  }
};
