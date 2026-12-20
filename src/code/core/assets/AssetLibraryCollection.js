var AssetLibraryCollection = class extends EventDispatcherWrapper {
  static {
    __name(this, "AssetLibraryCollection");
  }
  _assetLibraries = [];
  _loadingLibraries = [];
  _loaderContext;
  _binLibrary = null;
  _manifest = null;
  _name;
  _counter = 0;
  constructor(name) {
    super();
    this._name = name;
    this._loaderContext = {};
  }
  get url() {
    return "";
  }
  get name() {
    return this._name;
  }
  get isReady() {
    return this._loadingLibraries.length === 0;
  }
  get numAssets() {
    return this._assetLibraries.reduce((e, t) => e + t.numAssets, 0);
  }
  get nameArray() {
    return this._assetLibraries.flatMap((e) => e.nameArray);
  }
  get manifest() {
    if (this._manifest == null) {
      this._manifest = xmlFactory("");
    }
    return this._manifest;
  }
  get loaderContext() {
    return this._loaderContext;
  }
  set loaderContext(loaderContext) {
    this._loaderContext = loaderContext;
  }
  get binLibrary() {
    if (this._binLibrary == null) {
      this._binLibrary = new AssetLibrary("bin");
      this._assetLibraries.unshift(this._binLibrary);
    }
    return this._binLibrary;
  }
  loadFromFile(libraryLoader, t = false) {
    if (this.loaderContext == null) {
      this.loaderContext = this._loaderContext;
    }
    let assetLibrary = new AssetLibrary(`lib-${this._counter++}`);
    this._loadingLibraries.push(assetLibrary);
    assetLibrary.loadFromFile(libraryLoader, t);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadEventHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadEventHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadEventHandler);
  }
  loadFromResource(e, t) {
    return this.binLibrary.loadFromResource(e, t);
  }
  unload() {
    for (; this._loadingLibraries.length > 0;) this._loadingLibraries.pop()?.dispose();
    for (; this._assetLibraries.length > 0;) this._assetLibraries.pop()?.dispose();
  }
  dispose() {
    if (!this.disposed) {
      for (; this._assetLibraries.length > 0;) this._assetLibraries.pop()?.dispose();
      this._binLibrary = null;
      super.dispose();
    }
  }
  hasAssetLibrary(e) {
    return this._assetLibraries.some((t) => t.name === e);
  }
  getAssetLibraryByName(e) {
    return this._assetLibraries.find((t) => t.name === e) ?? null;
  }
  getAssetLibraryByUrl(e) {
    return this._assetLibraries.find((t) => t.url === e) ?? null;
  }
  getAssetLibraryByPartialUrl(e) {
    return this._assetLibraries.find((t) => t.url?.includes(e) ?? false) ?? null;
  }
  addAssetLibrary(assetLibraryCollection) {
    if (!this._assetLibraries.includes(assetLibraryCollection)) {
      this._assetLibraries.push(assetLibraryCollection);
    }
  }
  removeAssetLibrary(assetLibraryCollection) {
    let index = this._assetLibraries.indexOf(assetLibraryCollection);
    if (index >= 0) {
      this._assetLibraries.splice(index, 1);
    }
  }
  addOrReplaceAssetLibrary(assetLibraryCollection) {
    let index = this._assetLibraries.findIndex((r) => r.name === assetLibraryCollection.name);
    if (index >= 0) {
      this._assetLibraries[index] = assetLibraryCollection;
      return;
    }
    this._assetLibraries.push(assetLibraryCollection);
  }
  loadAssetFromFile(e, urlRequest, r = null, a = -1) {
    return this.binLibrary.loadAssetFromFile(e, urlRequest, r, a);
  }
  getAssetByName(e) {
    for (let t of this._assetLibraries) {
      let assetByName = t.getAssetByName(e);
      if (assetByName != null) return assetByName;
    }
    return null;
  }
  getAssetsByName(e) {
    let t = [];
    for (let r of this._assetLibraries) {
      let assetByName = r.getAssetByName(e);
      if (assetByName != null) {
        t.push(assetByName);
      }
    }
    return t;
  }
  getAssetByContent(e) {
    for (let t of this._assetLibraries) {
      let assetByContent = t.getAssetByContent(e);
      if (assetByContent != null) return assetByContent;
    }
    return null;
  }
  getAssetByIndex(e) {
    let t = 0;
    for (let r of this._assetLibraries) {
      let a = t + r.numAssets;
      if (e < a) return r.getAssetByIndex(e - t);
      t = a;
    }
    return null;
  }
  getAssetIndex(soundAsset) {
    let t = 0;
    for (let r of this._assetLibraries) {
      let assetIndex = r.getAssetIndex(soundAsset);
      if (assetIndex >= 0) return t + assetIndex;
      t += r.numAssets;
    }
    return -1;
  }
  hasAsset(e) {
    return this._assetLibraries.some((t) => t.hasAsset(e));
  }
  setAsset(e, soundAsset, r = true) {
    return this.binLibrary.setAsset(e, soundAsset, r);
  }
  createAsset(e, assetTypeDeclaration) {
    return this.binLibrary.createAsset(e, assetTypeDeclaration);
  }
  removeAsset(soundAsset) {
    for (let t of this._assetLibraries) if (t.removeAsset(soundAsset) === soundAsset) return soundAsset;
    return null;
  }
  registerAssetTypeDeclaration(assetTypeDeclaration, t = true) {
    return this.binLibrary.registerAssetTypeDeclaration(assetTypeDeclaration, t);
  }
  getAssetTypeDeclarationByMimeType(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByMimeType(e, true);
    for (let r of this._assetLibraries) {
      let assetTypeDeclarationByMimeType = r.getAssetTypeDeclarationByMimeType(e, false);
      if (assetTypeDeclarationByMimeType != null) return assetTypeDeclarationByMimeType;
    }
    return null;
  }
  getAssetTypeDeclarationByClass(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByClass(e, true);
    for (let r of this._assetLibraries) {
      let assetTypeDeclarationByClass = r.getAssetTypeDeclarationByClass(e, false);
      if (assetTypeDeclarationByClass != null) return assetTypeDeclarationByClass;
    }
    return null;
  }
  getAssetTypeDeclarationByFileName(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByFileName(e, true);
    for (let r of this._assetLibraries) {
      let assetTypeDeclarationByFileName = r.getAssetTypeDeclarationByFileName(e, false);
      if (assetTypeDeclarationByFileName != null) return assetTypeDeclarationByFileName;
    }
    return null;
  }
  getManifests() {
    return this._assetLibraries.map((e) => e.manifest);
  }
  loadEventHandler = __name((e) => {
    let t = e;
    let target = t.target;
    if (target != null && t.type === LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE) {
      let a = null;
      for (let i = 0; i < this._loadingLibraries.length; i++)
        if (((a = this._loadingLibraries[i] ?? null), a?.url === target.url)) {
          this._loadingLibraries.splice(i, 1);
          break;
        }
      if (a != null && !this._assetLibraries.includes(a)) {
        this._assetLibraries.push(a);
      }
      target.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadEventHandler);
      target.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadEventHandler);
      target.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadEventHandler);
      if (this._loadingLibraries.length === 0) {
        this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_LOADED));
      }
    }
  }, "loadEventHandler");
};
