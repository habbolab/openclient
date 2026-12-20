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
    return this._assetLibraries.reduce((total, library) => total + library.numAssets, 0);
  }
  get nameArray() {
    return this._assetLibraries.flatMap((library) => library.nameArray);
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
  loadFromFile(libraryLoader, fetchContentsOnLoad = false) {
    if (this.loaderContext == null) {
      this.loaderContext = this._loaderContext;
    }
    let assetLibrary = new AssetLibrary(`lib-${this._counter++}`);
    this._loadingLibraries.push(assetLibrary);
    assetLibrary.loadFromFile(libraryLoader, fetchContentsOnLoad);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadEventHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadEventHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadEventHandler);
  }
  loadFromResource(manifest, resource) {
    return this.binLibrary.loadFromResource(manifest, resource);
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
  hasAssetLibrary(name) {
    return this._assetLibraries.some((library) => library.name === name);
  }
  getAssetLibraryByName(name) {
    return this._assetLibraries.find((library) => library.name === name) ?? null;
  }
  getAssetLibraryByUrl(url) {
    return this._assetLibraries.find((library) => library.url === url) ?? null;
  }
  getAssetLibraryByPartialUrl(partialUrl) {
    return this._assetLibraries.find((library) => library.url?.includes(partialUrl) ?? false) ?? null;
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
    let index = this._assetLibraries.findIndex((library) => library.name === assetLibraryCollection.name);
    if (index >= 0) {
      this._assetLibraries[index] = assetLibraryCollection;
      return;
    }
    this._assetLibraries.push(assetLibraryCollection);
  }
  loadAssetFromFile(assetName, urlRequest, mimeType = null, loaderId = -1) {
    return this.binLibrary.loadAssetFromFile(assetName, urlRequest, mimeType, loaderId);
  }
  getAssetByName(name) {
    for (let library of this._assetLibraries) {
      let asset = library.getAssetByName(name);
      if (asset != null) return asset;
    }
    return null;
  }
  getAssetsByName(name) {
    let assets = [];
    for (let library of this._assetLibraries) {
      let asset = library.getAssetByName(name);
      if (asset != null) {
        assets.push(asset);
      }
    }
    return assets;
  }
  getAssetByContent(content) {
    for (let library of this._assetLibraries) {
      let assetByContent = library.getAssetByContent(content);
      if (assetByContent != null) return assetByContent;
    }
    return null;
  }
  getAssetByIndex(index) {
    let offset = 0;
    for (let library of this._assetLibraries) {
      let end = offset + library.numAssets;
      if (index < end) return library.getAssetByIndex(index - offset);
      offset = end;
    }
    return null;
  }
  getAssetIndex(soundAsset) {
    let offset = 0;
    for (let library of this._assetLibraries) {
      let assetIndex = library.getAssetIndex(soundAsset);
      if (assetIndex >= 0) return offset + assetIndex;
      offset += library.numAssets;
    }
    return -1;
  }
  hasAsset(assetName) {
    return this._assetLibraries.some((library) => library.hasAsset(assetName));
  }
  setAsset(assetName, soundAsset, overwrite = true) {
    return this.binLibrary.setAsset(assetName, soundAsset, overwrite);
  }
  createAsset(assetName, assetTypeDeclaration) {
    return this.binLibrary.createAsset(assetName, assetTypeDeclaration);
  }
  removeAsset(soundAsset) {
    for (let library of this._assetLibraries) if (library.removeAsset(soundAsset) === soundAsset) return soundAsset;
    return null;
  }
  registerAssetTypeDeclaration(assetTypeDeclaration, shared = true) {
    return this.binLibrary.registerAssetTypeDeclaration(assetTypeDeclaration, shared);
  }
  getAssetTypeDeclarationByMimeType(mimeType, shared = true) {
    if (shared) return this.binLibrary.getAssetTypeDeclarationByMimeType(mimeType, true);
    for (let library of this._assetLibraries) {
      let assetTypeDeclarationByMimeType = library.getAssetTypeDeclarationByMimeType(mimeType, false);
      if (assetTypeDeclarationByMimeType != null) return assetTypeDeclarationByMimeType;
    }
    return null;
  }
  getAssetTypeDeclarationByClass(assetTypeClass, shared = true) {
    if (shared) return this.binLibrary.getAssetTypeDeclarationByClass(assetTypeClass, true);
    for (let library of this._assetLibraries) {
      let assetTypeDeclarationByClass = library.getAssetTypeDeclarationByClass(assetTypeClass, false);
      if (assetTypeDeclarationByClass != null) return assetTypeDeclarationByClass;
    }
    return null;
  }
  getAssetTypeDeclarationByFileName(fileName, shared = true) {
    if (shared) return this.binLibrary.getAssetTypeDeclarationByFileName(fileName, true);
    for (let library of this._assetLibraries) {
      let assetTypeDeclarationByFileName = library.getAssetTypeDeclarationByFileName(fileName, false);
      if (assetTypeDeclarationByFileName != null) return assetTypeDeclarationByFileName;
    }
    return null;
  }
  getManifests() {
    return this._assetLibraries.map((library) => library.manifest);
  }
  loadEventHandler = __name((event) => {
    let libraryLoaderEvent = event;
    let target = libraryLoaderEvent.target;
    if (target != null && libraryLoaderEvent.type === LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE) {
      let loadedLibrary = null;
      for (let i = 0; i < this._loadingLibraries.length; i++)
        if (((loadedLibrary = this._loadingLibraries[i] ?? null), loadedLibrary?.url === target.url)) {
          this._loadingLibraries.splice(i, 1);
          break;
        }
      if (loadedLibrary != null && !this._assetLibraries.includes(loadedLibrary)) {
        this._assetLibraries.push(loadedLibrary);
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
