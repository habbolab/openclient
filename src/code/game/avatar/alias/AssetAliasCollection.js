var AssetAliasCollection = class {
  static {
    __name(this, "AssetAliasCollection");
  }
  _assets;
  _aliases = new Map();
  _avatarRenderManager;
  _missingAssetNames = {};
  constructor(avatarRenderManager, assets) {
    this._avatarRenderManager = avatarRenderManager;
    this._assets = assets;
  }
  dispose() {
    this._assets = null;
    this._aliases.clear();
  }
  reset() {
    this._missingAssetNames = {};
    this.init();
  }
  onAvatarAssetsLibraryReady(event) {
    let assetLibraryByPartialUrl = this._assets?.getAssetLibraryByPartialUrl(`/${event}.swf`);
    if (assetLibraryByPartialUrl == null) return;
    let manifest = assetLibraryByPartialUrl.manifest;
    for (let a of getXmlDescendants(manifest, "alias")) {
      let attribute = a.getAttribute("name") ?? "";
      this._aliases.set(attribute, new AssetAlias(a));
    }
  }
  init() {
    let manifests = this._assets?.getManifests() ?? [];
    for (let t of manifests)
      for (let r of getXmlDescendants(t, "alias")) {
        let attribute = r.getAttribute("name") ?? "";
        this._aliases.set(attribute, new AssetAlias(r));
      }
  }
  addAlias(e, t, r = false, a = false) {
    let documentElement = new DOMParser().parseFromString(
      `<alias name="${e}" link="${t}" fliph="${r ? 1 : 0}" flipv="${a ? 1 : 0}" />`,
      "text/xml",
    ).documentElement;
    this._aliases.set(e, new AssetAlias(documentElement));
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
    let assetName = this.getAssetName(e);
    if (this._missingAssetNames[assetName]) return null;
    let assetByName = this._assets?.getAssetByName(assetName) ?? null;
    if (assetByName == null && !this._missingAssetNames[assetName]) {
      this._avatarRenderManager?.events?.dispatchEvent?.(new AvatarRenderAssetErrorEvent(assetName));
      this._missingAssetNames[assetName] = true;
    }
    return assetByName;
  }
};
