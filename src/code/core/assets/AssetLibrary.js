var AssetLibrary = class AssetLibrary extends EventDispatcherWrapper {
  constructor(name, manifest = xmlFactory("")) {
    super();
    this._name = name;
    this._manifest = manifest;
    AssetLibrary._numAssetLibraryInstances += 1;
    AssetLibrary.initSharedAssetTypes();
  }
  static {
    __name(this, "AssetLibrary");
  }
  static ASSET_LIBRARY_LOAD_ERROR = "AssetLibraryLoadError";
  static ASSET_LIBRARY_LOADED = "AssetLibraryLoaded";
  static ASSET_LIBRARY_READY = "AssetLibraryReady";
  static ASSET_LIBRARY_UNLOADED = "AssetLibraryUnloaded";
  static _numAssetLibraryInstances = 0;
  static _cacheNamespace = "";
  static _gamedataCacheEnabled = false;
  static _sharedListOfTypesByMime = null;
  _file = null;
  _isReady = false;
  _numAssets = 0;
  _loader = null;
  _resource = null;
  _loadedClasses = new Map();
  _assetsByName = new Map();
  _assetLoaderStructsByUrl = new Map();
  _assetNameArray = [];
  _localListOfTypesByMime = new Map();
  _fetchContentsOnLoad = true;
  static get numAssetLibraryInstances() {
    return AssetLibrary._numAssetLibraryInstances;
  }
  static setCacheNamespace(namespace) {
    AssetLibrary._cacheNamespace = namespace ?? "";
  }
  static enableGamedataCache() {
    AssetLibrary._gamedataCacheEnabled = true;
  }
  get url() {
    return this._file;
  }
  get name() {
    return this._name;
  }
  get isReady() {
    return this._isReady;
  }
  get manifest() {
    return this._manifest;
  }
  get numAssets() {
    return this._numAssets;
  }
  get nameArray() {
    return [...this._assetNameArray];
  }
  dispose() {
    if (!this.disposed) {
      this.unload();
      this._loadedClasses.clear();
      this._localListOfTypesByMime.clear();
      this._manifest = xmlFactory("");
      this._name = "";
      AssetLibrary._numAssetLibraryInstances -= 1;
      super.dispose();
    }
  }
  loadFromFile(loader, fetchContentsOnLoad = true) {
    if (this._file === loader.url && this._isReady) {
      if (!this._fetchContentsOnLoad && fetchContentsOnLoad && this._resource != null) {
        this.loadFromResource(this._manifest, this._resource);
      }
      this._fetchContentsOnLoad = fetchContentsOnLoad;
      this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_READY));
      return;
    }
    if (this._loader !== loader) {
      this.detachLibraryLoader();
      this._loader = loader;
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
    }
    this._fetchContentsOnLoad = fetchContentsOnLoad;
    this._file = loader.url;
  }
  loadFromResource(manifest, resource) {
    this._manifest = manifest ?? "";
    this._resource = resource;
    let attachedBundle = getAttachedBundle(resource);
    this.disposeLoadedAssets(false);
    return attachedBundle != null
      ? (this.loadFromBundle(attachedBundle), (this._isReady = true), true)
      : this.fetchLibraryContents(this._manifest, resource)
        ? ((this._isReady = true), true)
        : false;
  }
  unload() {
    for (let assetLoaderStruct of this._assetLoaderStructsByUrl.values()) assetLoaderStruct.dispose();
    this._assetLoaderStructsByUrl.clear();
    this.disposeLoadedAssets(true);
    this._loadedClasses.clear();
    this.detachLibraryLoader();
    this._numAssets = 0;
    this._isReady = false;
    this._file = null;
    this._resource = null;
    this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_UNLOADED));
  }
  getClass(className) {
    let loadedClass = this._loadedClasses.get(className);
    if (loadedClass != null) return loadedClass;
    if (this._loader?.hasDefinition(className)) {
      let definition = this._loader.getDefinition(className);
      if (definition != null) {
        this._loadedClasses.set(className, definition);
        return definition;
      }
    }
    return null;
  }
  loadAssetFromFile(assetName, urlRequest, mimeType = null, loaderId = -1) {
    if (this.getAssetByName(assetName) != null) throw new Error(`Asset with name ${assetName} already exists!`);
    let url = urlRequest.url ?? "";
    let existingStruct = this._assetLoaderStructsByUrl.get(url);
    if (existingStruct != null && existingStruct.assetName === assetName) return existingStruct;
    let declaration =
      mimeType != null
        ? this.getAssetTypeDeclarationByMimeType(mimeType, true)
        : this.solveAssetTypeDeclarationFromUrl(url);
    if (declaration == null) throw new Error(`Couldn't solve asset type for file ${url}!`);
    let cachedData = this.readCachedAssetData(url);
    let assetLoader =
      cachedData != null
        ? new CachedAssetLoader(
            url,
            declaration.mimeType,
            this.buildCachedContent(declaration.mimeType, cachedData),
            cachedData,
            loaderId,
          )
        : new FetchAssetLoader(declaration.mimeType, loaderId);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onAssetLoaderEvent);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onAssetLoaderEvent);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_UNLOAD, this.onAssetLoaderEvent);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, this.onAssetLoaderEvent);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_STATUS, this.onAssetLoaderEvent);
    assetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_OPEN, this.onAssetLoaderEvent);
    let assetLoaderStruct = new AssetLoaderStruct(assetName, assetLoader);
    this._assetLoaderStructsByUrl.set(url, assetLoaderStruct);
    assetLoader.load(urlRequest);
    return assetLoaderStruct;
  }
  getAssetByName(assetName) {
    return this._assetsByName.get(assetName) ?? null;
  }
  getAssetByContent(content) {
    for (let asset of this._assetsByName.values()) if (asset.content === content) return asset;
    return null;
  }
  getAssetByIndex(index) {
    let assetName = this._assetNameArray[index];
    return assetName != null ? (this._assetsByName.get(assetName) ?? null) : null;
  }
  getAssetIndex(soundAsset) {
    let index = 0;
    for (let asset of this._assetsByName.values()) {
      if (asset === soundAsset) return index;
      index++;
    }
    return -1;
  }
  hasAsset(assetName) {
    return this._assetsByName.has(assetName);
  }
  setAsset(assetName, soundAsset, overwrite = true) {
    let isNew = !this._assetsByName.has(assetName);
    return (!overwrite && !isNew) || soundAsset == null
      ? false
      : (isNew && (this._numAssets++, this._assetNameArray.push(assetName)),
        this._assetsByName.set(assetName, soundAsset),
        true);
  }
  createAsset(assetName, assetTypeDeclaration) {
    if (this.hasAsset(assetName) || assetTypeDeclaration == null) return null;
    let asset = this.assetClass(assetTypeDeclaration, null);
    return this.setAsset(assetName, asset) ? asset : (asset.dispose(), null);
  }
  removeAsset(soundAsset) {
    for (let [assetName, asset] of this._assetsByName.entries())
      if (asset === soundAsset) {
        this._assetsByName.delete(assetName);
        let index = this._assetNameArray.indexOf(assetName);
        if (index >= 0) {
          this._assetNameArray.splice(index, 1);
        }
        this._numAssets--;
        return soundAsset;
      }
    return null;
  }
  registerAssetTypeDeclaration(assetTypeDeclaration, shared = true) {
    let registry = shared ? AssetLibrary._sharedListOfTypesByMime : this._localListOfTypesByMime;
    if (registry == null) throw new Error("Asset type registry has not been initialized.");
    if (registry.has(assetTypeDeclaration.mimeType))
      throw new Error(`Asset type ${assetTypeDeclaration.mimeType} already registered!`);
    registry.set(assetTypeDeclaration.mimeType, assetTypeDeclaration);
    return true;
  }
  getAssetTypeDeclarationByMimeType(mimeType, shared = true) {
    if (shared) {
      let declaration = AssetLibrary._sharedListOfTypesByMime?.get(mimeType);
      if (declaration != null) return declaration;
    }
    return this._localListOfTypesByMime.get(mimeType) ?? null;
  }
  getAssetTypeDeclarationByClass(assetTypeClass, shared = true) {
    if (shared) {
      for (let declaration of AssetLibrary._sharedListOfTypesByMime?.values() ?? [])
        if (declaration.assetTypeClass === assetTypeClass) return declaration;
    }
    for (let declaration of this._localListOfTypesByMime.values())
      if (declaration.assetTypeClass === assetTypeClass) return declaration;
    return null;
  }
  getAssetTypeDeclarationByFileName(fileName, shared = true) {
    let cleanName = fileName.split("?")[0] ?? fileName;
    let extension = cleanName.includes(".") ? cleanName.slice(cleanName.lastIndexOf(".") + 1).toLowerCase() : "";
    if (!extension) return null;
    if (shared) {
      for (let declaration of AssetLibrary._sharedListOfTypesByMime?.values() ?? [])
        if (declaration.fileTypes.some((fileType) => String(fileType).toLowerCase() === extension)) return declaration;
    }
    for (let declaration of this._localListOfTypesByMime.values())
      if (declaration.fileTypes.some((fileType) => String(fileType).toLowerCase() === extension)) return declaration;
    return null;
  }
  solveAssetTypeDeclarationFromUrl(url) {
    return (
      this.getAssetTypeDeclarationByFileName(url, true) ??
      this.getAssetTypeDeclarationByMimeType("application/octet-stream", true)
    );
  }
  disposeLoadedAssets(resetReady) {
    for (let asset of this._assetsByName.values()) asset.dispose();
    this._assetsByName.clear();
    this._assetNameArray.length = 0;
    this._numAssets = 0;
    if (resetReady) {
      this._isReady = false;
    }
  }
  detachLibraryLoader() {
    if (this._loader != null) {
      this._loader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
      this._loader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
      this._loader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
      this._loader = null;
    }
  }
  loadFromBundle(bundle) {
    for (let bundleAsset of getBundleAssets(bundle)) {
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(bundleAsset.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      if (assetTypeDeclarationByMimeType == null) continue;
      let asset = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      asset.setUnknownContent(toByteArrayContent(bundleAsset.content));
      if (bundleAsset.params != null && Object.keys(bundleAsset.params).length > 0) {
        asset.setParamsDesc(bundleAsset.params);
      }
      this.setAsset(bundleAsset.name, asset, true);
    }
    this.registerSpritesheetFrames(bundle);
    for (let aliasEntry of bundle.aliases) {
      let sourceAsset = this.getAssetByName(aliasEntry.ref);
      if (sourceAsset == null) continue;
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(aliasEntry.mimeType ?? getAssetMimeType(sourceAsset), true) ??
        sourceAsset.declaration;
      if (assetTypeDeclarationByMimeType == null) continue;
      let aliasAsset = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      this.copyAliasSourceAsset(aliasAsset, sourceAsset);
      if (aliasEntry.params != null && Object.keys(aliasEntry.params).length > 0) {
        aliasAsset.setParamsDesc(aliasEntry.params);
      }
      this.setAsset(aliasEntry.name, aliasAsset, true);
    }
  }
  registerSpritesheetFrames(bundle) {
    for (let bundleAsset of getBundleAssets(bundle)) {
      if (!isSpritesheetAssetData(bundleAsset.content)) continue;
      let content = bundleAsset.content;
      let image = content.spritesheet?.meta?.image ?? "";
      if (image === "") continue;
      let spritesheetImage = this.getAssetByName(image);
      if (!(spritesheetImage instanceof BitmapDataAsset)) continue;
      let declaration = spritesheetImage.declaration ?? this.getAssetTypeDeclarationByMimeType("image/png", true);
      if (declaration == null) continue;
      let name = content.name ?? stripFileExtension(image);
      let assets = content.assets ?? {};
      let frames = content.spritesheet?.frames ?? {};
      let map = new Map(Object.entries(assets));
      for (let assetKey of Object.keys(assets)) {
        let sourceName = resolveAssetSourceName(assets, assetKey);
        if (!map.has(sourceName) && this.getAssetByName(sourceName) == null) {
          map.set(sourceName, {});
        }
      }
      for (let [assetKey, frameData] of map) {
        let sourceName = resolveAssetSourceName(assets, assetKey);
        let spritesheetFrame = findSpritesheetFrame(frames, name, sourceName, image);
        if (spritesheetFrame == null) continue;
        let asset = this.assetClass(declaration, this._file);
        let width = Math.trunc(spritesheetFrame.sourceSize?.w ?? spritesheetFrame.frame.w);
        let height = Math.trunc(spritesheetFrame.sourceSize?.h ?? spritesheetFrame.frame.h);
        let offsetX = adjustOffsetForFlip(Math.trunc(frameData.x ?? 0), width, frameData.flipH === true);
        let offsetY = adjustOffsetForFlip(Math.trunc(frameData.y ?? 0), height, frameData.flipV === true);
        let params = {
          offset: `${offsetX},${offsetY}`,
          region: `0,0,${width},${height}`,
          sourceRegion: `${spritesheetFrame.frame.x},${spritesheetFrame.frame.y},${spritesheetFrame.frame.w},${spritesheetFrame.frame.h}`,
        };
        if (spritesheetFrame.spriteSourceSize != null) {
          params.spriteSourceSize = `${Math.trunc(spritesheetFrame.spriteSourceSize.x ?? 0)},${Math.trunc(spritesheetFrame.spriteSourceSize.y ?? 0)},${Math.trunc(spritesheetFrame.spriteSourceSize.w ?? spritesheetFrame.frame.w)},${Math.trunc(spritesheetFrame.spriteSourceSize.h ?? spritesheetFrame.frame.h)}`;
        }
        if (spritesheetFrame.sourceSize != null) {
          params.sourceSize = `${Math.trunc(spritesheetFrame.sourceSize.w ?? spritesheetFrame.frame.w)},${Math.trunc(spritesheetFrame.sourceSize.h ?? spritesheetFrame.frame.h)}`;
        }
        if (frameData.flipH != null) {
          params.flipH = frameData.flipH ? "1" : "0";
        }
        if (frameData.flipV != null) {
          params.flipV = frameData.flipV ? "1" : "0";
        }
        asset.setUnknownContent(spritesheetImage);
        asset.setParamsDesc(params);
        this.setAsset(assetKey, asset, true);
      }
    }
  }
  fetchLibraryContents(manifest, resource) {
    if (!manifest) return false;
    let { assets, aliases } = parseManifestXml(manifest.toXMLString());
    let resourceData = resource;
    for (let assetEntry of assets) {
      let assetTypeDeclarationByMimeType = this.getAssetTypeDeclarationByMimeType(assetEntry.mimeType, true);
      if (assetTypeDeclarationByMimeType == null) continue;
      let asset = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      asset.setUnknownContent(toByteArrayContent(resourceData[assetEntry.name]));
      if (assetEntry.params.length > 0) {
        asset.setParamsDesc(assetEntry.params);
      }
      this.setAsset(assetEntry.name, asset, true);
    }
    for (let aliasEntry of aliases) {
      let sourceAsset = this.getAssetByName(aliasEntry.ref);
      if (sourceAsset == null) continue;
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(aliasEntry.mimeType ?? getAssetMimeType(sourceAsset), true) ??
        sourceAsset.declaration;
      if (assetTypeDeclarationByMimeType == null) continue;
      let aliasAsset = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      this.copyAliasSourceAsset(aliasAsset, sourceAsset);
      if (aliasEntry.params.length > 0) {
        aliasAsset.setParamsDesc(aliasEntry.params);
      }
      this.setAsset(aliasEntry.name, aliasAsset, true);
    }
    return true;
  }
  assetClass(declaration, url) {
    let assetTypeClass = declaration.assetTypeClass;
    return new assetTypeClass(declaration, url);
  }
  copyAliasSourceAsset(targetAsset, sourceAsset) {
    if (targetAsset instanceof BitmapDataAsset && sourceAsset instanceof BitmapDataAsset) {
      targetAsset.setFromOtherAsset(sourceAsset);
      return;
    }
    if (targetAsset instanceof XmlAsset && sourceAsset instanceof XmlAsset) {
      targetAsset.setUnknownContent(sourceAsset.content);
      return;
    }
    if (targetAsset.constructor === sourceAsset.constructor) {
      targetAsset.setFromOtherAsset(sourceAsset);
      return;
    }
    targetAsset.setUnknownContent(sourceAsset.content);
  }
  readCachedAssetData(url) {
    if (!true || !this.shouldCacheAssetUrl(url)) return null;
    let coreFileProxy = getCoreFileProxy();
    let cacheDirName = this.cacheDirNameForUrl(url);
    if (coreFileProxy == null || !coreFileProxy.cacheFileExists(cacheDirName)) return null;
    let cachedData = coreFileProxy.readCache(cacheDirName);
    cachedData.position = 0;
    return cachedData;
  }
  writeCachedAssetData(url, mimeType, content, bytes) {
    if (!true || !this.shouldCacheAssetUrl(url)) return;
    let coreFileProxy = getCoreFileProxy();
    coreFileProxy?.writeCache(this.cacheDirNameForUrl(url), this.buildCacheFileBytes(mimeType, content, bytes));
  }
  buildCachedContent(mimeType, cachedData) {
    let bytes = ByteArray.fromBytesCopy(cachedData.toUint8Array().slice());
    return mimeType.startsWith("text/")
      ? ((bytes.position = 0), bytes.readUTFBytes(bytes.length))
      : mimeType === "image/png" || mimeType === "image/jpeg" || mimeType === "image/gif"
        ? ((bytes.position = 0), new Bitmap(new PngBitmapDataDecoder().decode(bytes)))
        : ((bytes.position = 0), bytes);
  }
  buildCacheFileBytes(mimeType, content, bytes) {
    return bytes.length > 0
      ? ByteArray.fromBytesCopy(bytes.toUint8Array().slice())
      : content instanceof ByteArray
        ? ByteArray.fromBytesCopy(content.toUint8Array().slice())
        : typeof content == "string"
          ? ByteArray.fromUTF8String(content)
          : ByteArray.fromUTF8String(String(content ?? ""));
  }
  shouldCacheAssetUrl(url) {
    return AssetLibrary._gamedataCacheEnabled ? this.hasHashedSuffix(url) : false;
  }
  hasHashedSuffix(url) {
    let index = url.indexOf("?");
    let path = index >= 0 ? url.substring(0, index) : url;
    let slashIndex = path.lastIndexOf("/");
    if (slashIndex < 0 || slashIndex === path.length - 1) return false;
    let fileName = path.substring(slashIndex + 1);
    return /^[0-9a-f]{32,}$/i.test(fileName);
  }
  cacheDirNameForUrl(url) {
    let namespace = (
      AssetLibrary._cacheNamespace !== "" ? AssetLibrary._cacheNamespace : this.extractUrlHost(url)
    ).replace(/[^a-zA-Z0-9._-]/g, "_");
    let cacheKey = this.cacheKeyForUrl(url);
    return namespace !== "" ? `${namespace}/${cacheKey}` : cacheKey;
  }
  extractUrlHost(url) {
    let index = url.indexOf("://");
    if (index < 0) return "";
    let hostStart = index + 3;
    let hostEnd = url.indexOf("/", hostStart);
    return hostEnd < 0 ? url.substring(hostStart) : url.substring(hostStart, hostEnd);
  }
  cacheKeyForUrl(url) {
    let path = url.split("?")[0] ?? url;
    let slashIndex = path.lastIndexOf("/");
    let key = (slashIndex >= 0 ? path.substring(slashIndex + 1) : path).replace(/[^a-zA-Z0-9._-]/g, "_");
    if (key !== "") return key;
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      hash = (hash << 5) - hash + url.charCodeAt(i);
      hash |= 0;
    }
    return String(Math.abs(hash));
  }
  onAssetLoaderEvent = __name((event) => {
    let assetLoaderEvent = event;
    let target = assetLoaderEvent.target;
    if (target == null || target.url == null) throw new Error("Failed to resolve asset loader from event target.");
    let assetLoaderStruct = this._assetLoaderStructsByUrl.get(target.url);
    if (assetLoaderStruct == null) throw new Error(`Asset loader structure was lost! ${target.url}`);
    let finished = false;
    if (assetLoaderEvent.type === AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE) {
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(target.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      finished = true;
      if (assetTypeDeclarationByMimeType != null) {
        let asset = this.assetClass(assetTypeDeclarationByMimeType, target.url);
        asset.setUnknownContent(target.content);
        this.setAsset(assetLoaderStruct.assetName, asset, true);
        this.writeCachedAssetData(target.url, assetTypeDeclarationByMimeType.mimeType, target.content, target.bytes);
      }
    } else if (assetLoaderEvent.type === AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR) {
      finished = true;
    }
    assetLoaderStruct.dispatchEvent(new AssetLoaderEvent(assetLoaderEvent.type, target.errorCode));
    if (finished) {
      this._assetLoaderStructsByUrl.delete(target.url);
      assetLoaderStruct.dispose();
    }
  }, "onAssetLoaderEvent");
  libraryLoadedHandler = __name((event) => {
    let target = event.target;
    if (target == null) throw new Error("Failed to resolve LibraryLoader from event target.");
    this._manifest = target.manifest;
    this._resource = target.resource;
    this._file = target.url;
    if (this._fetchContentsOnLoad && this._resource != null) {
      this.loadFromResource(this._manifest, this._resource);
    } else {
      this._isReady = true;
    }
    this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_LOADED));
    this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_READY));
  }, "libraryLoadedHandler");
  loadProgressHandler = __name((event) => {
    this.dispatchEvent(event);
  }, "loadProgressHandler");
  loadErrorHandler = __name((event) => {
    this._isReady = false;
    this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR));
  }, "loadErrorHandler");
  static initSharedAssetTypes() {
    if (AssetLibrary._sharedListOfTypesByMime == null) {
      AssetLibrary._sharedListOfTypesByMime = new Map([
        ["application/octet-stream", new AssetTypeDeclaration("application/octet-stream", UnknownAsset, null, "bin")],
        ["application/json", new AssetTypeDeclaration("application/json", UnknownAsset, null, "json")],
        ["text/plain", new AssetTypeDeclaration("text/plain", TextAsset, null, "txt")],
        ["text/xml", new AssetTypeDeclaration("text/xml", XmlAsset, null, "xml")],
        ["text/html", new AssetTypeDeclaration("text/html", XmlAsset, null, "htm", "html")],
        ["image/png", new AssetTypeDeclaration("image/png", BitmapDataAsset, null, "png")],
        ["image/jpeg", new AssetTypeDeclaration("image/jpeg", BitmapDataAsset, null, "jpg", "jpeg")],
        ["image/gif", new AssetTypeDeclaration("image/gif", BitmapDataAsset, null, "gif")],
        ["audio/mpeg", new AssetTypeDeclaration("audio/mpeg", SoundAsset, SoundFileLoader, "mp3")],
        ["audio/mp3", new AssetTypeDeclaration("audio/mp3", SoundAsset, SoundFileLoader, "mp3")],
        ["sound/mp3", new AssetTypeDeclaration("sound/mp3", SoundAsset, SoundFileLoader, "mp3")],
        ["audio/ogg", new AssetTypeDeclaration("audio/ogg", SoundAsset, SoundFileLoader, "ogg")],
        ["audio/wav", new AssetTypeDeclaration("audio/wav", SoundAsset, SoundFileLoader, "wav")],
        ["audio/x-wav", new AssetTypeDeclaration("audio/x-wav", SoundAsset, SoundFileLoader, "wav")],
      ]);
    }
  }
};
