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
    for (let aliasElement of getXmlDescendants(manifest, "alias")) {
      let attribute = aliasElement.getAttribute("name") ?? "";
      this._aliases.set(attribute, new AssetAlias(aliasElement));
    }
  }
  init() {
    let manifests = this._assets?.getManifests() ?? [];
    for (let manifest of manifests)
      for (let aliasElement of getXmlDescendants(manifest, "alias")) {
        let attribute = aliasElement.getAttribute("name") ?? "";
        this._aliases.set(attribute, new AssetAlias(aliasElement));
      }
  }
  addAlias(name, link, flipH = false, flipV = false) {
    let documentElement = new DOMParser().parseFromString(
      `<alias name="${name}" link="${link}" fliph="${flipH ? 1 : 0}" flipv="${flipV ? 1 : 0}" />`,
      "text/xml",
    ).documentElement;
    this._aliases.set(name, new AssetAlias(documentElement));
  }
  hasAlias(name) {
    return this._aliases.has(name);
  }
  getAssetName(name) {
    let resolvedName = name;
    let remainingHops = 5;
    for (; this.hasAlias(resolvedName) && remainingHops >= 0;) {
      resolvedName = this._aliases.get(resolvedName)?.link ?? resolvedName;
      remainingHops--;
    }
    return resolvedName;
  }
  getAssetByName(name) {
    let assetName = this.getAssetName(name);
    if (this._missingAssetNames[assetName]) return null;
    let assetByName = this._assets?.getAssetByName(assetName) ?? null;
    if (assetByName == null && !this._missingAssetNames[assetName]) {
      this._avatarRenderManager?.events?.dispatchEvent?.(new AvatarRenderAssetErrorEvent(assetName));
      this._missingAssetNames[assetName] = true;
    }
    return assetByName;
  }
};
