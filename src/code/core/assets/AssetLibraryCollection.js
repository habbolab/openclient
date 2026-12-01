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
  constructor(e) {
    super();
    this._name = e;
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
  set loaderContext(e) {
    this._loaderContext = e;
  }
  get binLibrary() {
    if (this._binLibrary == null) {
      this._binLibrary = new AssetLibrary("bin");
      this._assetLibraries.unshift(this._binLibrary);
    }
    return this._binLibrary;
  }
  loadFromFile(e, t = false) {
    if (this.loaderContext == null) {
      this.loaderContext = this._loaderContext;
    }
    let r = new AssetLibrary(`lib-${this._counter++}`);
    this._loadingLibraries.push(r);
    r.loadFromFile(e, t);
    e.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadEventHandler);
    e.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadEventHandler);
    e.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadEventHandler);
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
  addAssetLibrary(e) {
    if (!this._assetLibraries.includes(e)) {
      this._assetLibraries.push(e);
    }
  }
  removeAssetLibrary(e) {
    let t = this._assetLibraries.indexOf(e);
    if (t >= 0) {
      this._assetLibraries.splice(t, 1);
    }
  }
  addOrReplaceAssetLibrary(e) {
    let t = this._assetLibraries.findIndex((r) => r.name === e.name);
    if (t >= 0) {
      this._assetLibraries[t] = e;
      return;
    }
    this._assetLibraries.push(e);
  }
  loadAssetFromFile(e, t, r = null, a = -1) {
    return this.binLibrary.loadAssetFromFile(e, t, r, a);
  }
  getAssetByName(e) {
    for (let t of this._assetLibraries) {
      let r = t.getAssetByName(e);
      if (r != null) return r;
    }
    return null;
  }
  getAssetsByName(e) {
    let t = [];
    for (let r of this._assetLibraries) {
      let a = r.getAssetByName(e);
      if (a != null) {
        t.push(a);
      }
    }
    return t;
  }
  getAssetByContent(e) {
    for (let t of this._assetLibraries) {
      let r = t.getAssetByContent(e);
      if (r != null) return r;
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
  getAssetIndex(e) {
    let t = 0;
    for (let r of this._assetLibraries) {
      let a = r.getAssetIndex(e);
      if (a >= 0) return t + a;
      t += r.numAssets;
    }
    return -1;
  }
  hasAsset(e) {
    return this._assetLibraries.some((t) => t.hasAsset(e));
  }
  setAsset(e, t, r = true) {
    return this.binLibrary.setAsset(e, t, r);
  }
  createAsset(e, t) {
    return this.binLibrary.createAsset(e, t);
  }
  removeAsset(e) {
    for (let t of this._assetLibraries) if (t.removeAsset(e) === e) return e;
    return null;
  }
  registerAssetTypeDeclaration(e, t = true) {
    return this.binLibrary.registerAssetTypeDeclaration(e, t);
  }
  getAssetTypeDeclarationByMimeType(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByMimeType(e, true);
    for (let r of this._assetLibraries) {
      let a = r.getAssetTypeDeclarationByMimeType(e, false);
      if (a != null) return a;
    }
    return null;
  }
  getAssetTypeDeclarationByClass(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByClass(e, true);
    for (let r of this._assetLibraries) {
      let a = r.getAssetTypeDeclarationByClass(e, false);
      if (a != null) return a;
    }
    return null;
  }
  getAssetTypeDeclarationByFileName(e, t = true) {
    if (t) return this.binLibrary.getAssetTypeDeclarationByFileName(e, true);
    for (let r of this._assetLibraries) {
      let a = r.getAssetTypeDeclarationByFileName(e, false);
      if (a != null) return a;
    }
    return null;
  }
  getManifests() {
    return this._assetLibraries.map((e) => e.manifest);
  }
  loadEventHandler = __name((e) => {
    let t = e;
    let r = t.target;
    if (r != null && t.type === LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE) {
      let a = null;
      for (let s = 0; s < this._loadingLibraries.length; s++)
        if (((a = this._loadingLibraries[s] ?? null), a?.url === r.url)) {
          this._loadingLibraries.splice(s, 1);
          break;
        }
      if (a != null && !this._assetLibraries.includes(a)) {
        this._assetLibraries.push(a);
      }
      r.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadEventHandler);
      r.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadEventHandler);
      r.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadEventHandler);
      if (this._loadingLibraries.length === 0) {
        this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_LOADED));
      }
    }
  }, "loadEventHandler");
};
