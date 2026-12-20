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
  static setCacheNamespace(t) {
    AssetLibrary._cacheNamespace = t ?? "";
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
  loadFromResource(t, resource) {
    this._manifest = t ?? "";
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
    for (let t of this._assetLoaderStructsByUrl.values()) t.dispose();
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
  getClass(t) {
    let r = this._loadedClasses.get(t);
    if (r != null) return r;
    if (this._loader?.hasDefinition(t)) {
      let definition = this._loader.getDefinition(t);
      if (definition != null) {
        this._loadedClasses.set(t, definition);
        return definition;
      }
    }
    return null;
  }
  loadAssetFromFile(t, urlRequest, a = null, s = -1) {
    if (this.getAssetByName(t) != null) throw new Error(`Asset with name ${t} already exists!`);
    let url = urlRequest.url ?? "";
    let d = this._assetLoaderStructsByUrl.get(url);
    if (d != null && d.assetName === t) return d;
    let c = a != null ? this.getAssetTypeDeclarationByMimeType(a, true) : this.solveAssetTypeDeclarationFromUrl(url);
    if (c == null) throw new Error(`Couldn't solve asset type for file ${url}!`);
    let f = this.readCachedAssetData(url);
    let l =
      f != null
        ? new CachedAssetLoader(url, c.mimeType, this.buildCachedContent(c.mimeType, f), f, s)
        : new FetchAssetLoader(c.mimeType, s);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_UNLOAD, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_STATUS, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_OPEN, this.onAssetLoaderEvent);
    let assetLoaderStruct = new AssetLoaderStruct(t, l);
    this._assetLoaderStructsByUrl.set(url, assetLoaderStruct);
    l.load(urlRequest);
    return assetLoaderStruct;
  }
  getAssetByName(t) {
    return this._assetsByName.get(t) ?? null;
  }
  getAssetByContent(t) {
    for (let r of this._assetsByName.values()) if (r.content === t) return r;
    return null;
  }
  getAssetByIndex(t) {
    let r = this._assetNameArray[t];
    return r != null ? (this._assetsByName.get(r) ?? null) : null;
  }
  getAssetIndex(soundAsset) {
    let r = 0;
    for (let a of this._assetsByName.values()) {
      if (a === soundAsset) return r;
      r++;
    }
    return -1;
  }
  hasAsset(t) {
    return this._assetsByName.has(t);
  }
  setAsset(t, soundAsset, a = true) {
    let s = !this._assetsByName.has(t);
    return (!a && !s) || soundAsset == null
      ? false
      : (s && (this._numAssets++, this._assetNameArray.push(t)), this._assetsByName.set(t, soundAsset), true);
  }
  createAsset(t, assetTypeDeclaration) {
    if (this.hasAsset(t) || assetTypeDeclaration == null) return null;
    let a = this.assetClass(assetTypeDeclaration, null);
    return this.setAsset(t, a) ? a : (a.dispose(), null);
  }
  removeAsset(soundAsset) {
    for (let [r, a] of this._assetsByName.entries())
      if (a === soundAsset) {
        this._assetsByName.delete(r);
        let index = this._assetNameArray.indexOf(r);
        if (index >= 0) {
          this._assetNameArray.splice(index, 1);
        }
        this._numAssets--;
        return soundAsset;
      }
    return null;
  }
  registerAssetTypeDeclaration(assetTypeDeclaration, r = true) {
    let a = r ? AssetLibrary._sharedListOfTypesByMime : this._localListOfTypesByMime;
    if (a == null) throw new Error("Asset type registry has not been initialized.");
    if (a.has(assetTypeDeclaration.mimeType))
      throw new Error(`Asset type ${assetTypeDeclaration.mimeType} already registered!`);
    a.set(assetTypeDeclaration.mimeType, assetTypeDeclaration);
    return true;
  }
  getAssetTypeDeclarationByMimeType(t, r = true) {
    if (r) {
      let a = AssetLibrary._sharedListOfTypesByMime?.get(t);
      if (a != null) return a;
    }
    return this._localListOfTypesByMime.get(t) ?? null;
  }
  getAssetTypeDeclarationByClass(t, r = true) {
    if (r) {
      for (let a of AssetLibrary._sharedListOfTypesByMime?.values() ?? []) if (a.assetTypeClass === t) return a;
    }
    for (let a of this._localListOfTypesByMime.values()) if (a.assetTypeClass === t) return a;
    return null;
  }
  getAssetTypeDeclarationByFileName(t, r = true) {
    let a = t.split("?")[0] ?? t;
    let s = a.includes(".") ? a.slice(a.lastIndexOf(".") + 1).toLowerCase() : "";
    if (!s) return null;
    if (r) {
      for (let o of AssetLibrary._sharedListOfTypesByMime?.values() ?? [])
        if (o.fileTypes.some((d) => String(d).toLowerCase() === s)) return o;
    }
    for (let o of this._localListOfTypesByMime.values())
      if (o.fileTypes.some((d) => String(d).toLowerCase() === s)) return o;
    return null;
  }
  solveAssetTypeDeclarationFromUrl(t) {
    return (
      this.getAssetTypeDeclarationByFileName(t, true) ??
      this.getAssetTypeDeclarationByMimeType("application/octet-stream", true)
    );
  }
  disposeLoadedAssets(t) {
    for (let r of this._assetsByName.values()) r.dispose();
    this._assetsByName.clear();
    this._assetNameArray.length = 0;
    this._numAssets = 0;
    if (t) {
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
  loadFromBundle(t) {
    for (let r of getBundleAssets(t)) {
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(r.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      if (assetTypeDeclarationByMimeType == null) continue;
      let s = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      s.setUnknownContent(toByteArrayContent(r.content));
      if (r.params != null && Object.keys(r.params).length > 0) {
        s.setParamsDesc(r.params);
      }
      this.setAsset(r.name, s, true);
    }
    this.registerSpritesheetFrames(t);
    for (let r of t.aliases) {
      let assetByName = this.getAssetByName(r.ref);
      if (assetByName == null) continue;
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(r.mimeType ?? getAssetMimeType(assetByName), true) ??
        assetByName.declaration;
      if (assetTypeDeclarationByMimeType == null) continue;
      let o = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      this.copyAliasSourceAsset(o, assetByName);
      if (r.params != null && Object.keys(r.params).length > 0) {
        o.setParamsDesc(r.params);
      }
      this.setAsset(r.name, o, true);
    }
  }
  registerSpritesheetFrames(t) {
    for (let r of getBundleAssets(t)) {
      if (!isSpritesheetAssetData(r.content)) continue;
      let content = r.content;
      let image = content.spritesheet?.meta?.image ?? "";
      if (image === "") continue;
      let assetByName = this.getAssetByName(image);
      if (!(assetByName instanceof BitmapDataAsset)) continue;
      let declaration = assetByName.declaration ?? this.getAssetTypeDeclarationByMimeType("image/png", true);
      if (declaration == null) continue;
      let name = content.name ?? stripFileExtension(image);
      let assets = content.assets ?? {};
      let frames = content.spritesheet?.frames ?? {};
      let map = new Map(Object.entries(assets));
      for (let _ of Object.keys(assets)) {
        let u = resolveAssetSourceName(assets, _);
        if (!map.has(u) && this.getAssetByName(u) == null) {
          map.set(u, {});
        }
      }
      for (let [_, u] of map) {
        let p = resolveAssetSourceName(assets, _);
        let spritesheetFrame = findSpritesheetFrame(frames, name, p, image);
        if (spritesheetFrame == null) continue;
        let v = this.assetClass(declaration, this._file);
        let w = Math.trunc(spritesheetFrame.sourceSize?.w ?? spritesheetFrame.frame.w);
        let I = Math.trunc(spritesheetFrame.sourceSize?.h ?? spritesheetFrame.frame.h);
        let C = adjustOffsetForFlip(Math.trunc(u.x ?? 0), w, u.flipH === true);
        let W = adjustOffsetForFlip(Math.trunc(u.y ?? 0), I, u.flipV === true);
        let T = {
          offset: `${C},${W}`,
          region: `0,0,${w},${I}`,
          sourceRegion: `${spritesheetFrame.frame.x},${spritesheetFrame.frame.y},${spritesheetFrame.frame.w},${spritesheetFrame.frame.h}`,
        };
        if (spritesheetFrame.spriteSourceSize != null) {
          T.spriteSourceSize = `${Math.trunc(spritesheetFrame.spriteSourceSize.x ?? 0)},${Math.trunc(spritesheetFrame.spriteSourceSize.y ?? 0)},${Math.trunc(spritesheetFrame.spriteSourceSize.w ?? spritesheetFrame.frame.w)},${Math.trunc(spritesheetFrame.spriteSourceSize.h ?? spritesheetFrame.frame.h)}`;
        }
        if (spritesheetFrame.sourceSize != null) {
          T.sourceSize = `${Math.trunc(spritesheetFrame.sourceSize.w ?? spritesheetFrame.frame.w)},${Math.trunc(spritesheetFrame.sourceSize.h ?? spritesheetFrame.frame.h)}`;
        }
        if (u.flipH != null) {
          T.flipH = u.flipH ? "1" : "0";
        }
        if (u.flipV != null) {
          T.flipV = u.flipV ? "1" : "0";
        }
        v.setUnknownContent(assetByName);
        v.setParamsDesc(T);
        this.setAsset(_, v, true);
      }
    }
  }
  fetchLibraryContents(t, r) {
    if (!t) return false;
    let { assets: a, aliases: s } = parseManifestXml(t.toXMLString());
    let o = r;
    for (let d of a) {
      let assetTypeDeclarationByMimeType = this.getAssetTypeDeclarationByMimeType(d.mimeType, true);
      if (assetTypeDeclarationByMimeType == null) continue;
      let f = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      f.setUnknownContent(toByteArrayContent(o[d.name]));
      if (d.params.length > 0) {
        f.setParamsDesc(d.params);
      }
      this.setAsset(d.name, f, true);
    }
    for (let d of s) {
      let assetByName = this.getAssetByName(d.ref);
      if (assetByName == null) continue;
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(d.mimeType ?? getAssetMimeType(assetByName), true) ??
        assetByName.declaration;
      if (assetTypeDeclarationByMimeType == null) continue;
      let l = this.assetClass(assetTypeDeclarationByMimeType, this._file);
      this.copyAliasSourceAsset(l, assetByName);
      if (d.params.length > 0) {
        l.setParamsDesc(d.params);
      }
      this.setAsset(d.name, l, true);
    }
    return true;
  }
  assetClass(t, r) {
    let assetTypeClass = t.assetTypeClass;
    return new assetTypeClass(t, r);
  }
  copyAliasSourceAsset(t, r) {
    if (t instanceof BitmapDataAsset && r instanceof BitmapDataAsset) {
      t.setFromOtherAsset(r);
      return;
    }
    if (t instanceof XmlAsset && r instanceof XmlAsset) {
      t.setUnknownContent(r.content);
      return;
    }
    if (t.constructor === r.constructor) {
      t.setFromOtherAsset(r);
      return;
    }
    t.setUnknownContent(r.content);
  }
  readCachedAssetData(t) {
    if (!true || !this.shouldCacheAssetUrl(t)) return null;
    let coreFileProxy = getCoreFileProxy();
    let a = this.cacheDirNameForUrl(t);
    if (coreFileProxy == null || !coreFileProxy.cacheFileExists(a)) return null;
    let s = coreFileProxy.readCache(a);
    s.position = 0;
    return s;
  }
  writeCachedAssetData(t, r, a, s) {
    if (!true || !this.shouldCacheAssetUrl(t)) return;
    let coreFileProxy = getCoreFileProxy();
    coreFileProxy?.writeCache(this.cacheDirNameForUrl(t), this.buildCacheFileBytes(r, a, s));
  }
  buildCachedContent(t, r) {
    let a = ByteArray.fromBytesCopy(r.toUint8Array().slice());
    return t.startsWith("text/")
      ? ((a.position = 0), a.readUTFBytes(a.length))
      : t === "image/png" || t === "image/jpeg" || t === "image/gif"
        ? ((a.position = 0), new Bitmap(new PngBitmapDataDecoder().decode(a)))
        : ((a.position = 0), a);
  }
  buildCacheFileBytes(t, r, a) {
    return a.length > 0
      ? ByteArray.fromBytesCopy(a.toUint8Array().slice())
      : r instanceof ByteArray
        ? ByteArray.fromBytesCopy(r.toUint8Array().slice())
        : typeof r == "string"
          ? ByteArray.fromUTF8String(r)
          : ByteArray.fromUTF8String(String(r ?? ""));
  }
  shouldCacheAssetUrl(t) {
    return AssetLibrary._gamedataCacheEnabled ? this.hasHashedSuffix(t) : false;
  }
  hasHashedSuffix(t) {
    let index = t.indexOf("?");
    let a = index >= 0 ? t.substring(0, index) : t;
    let s = a.lastIndexOf("/");
    if (s < 0 || s === a.length - 1) return false;
    let o = a.substring(s + 1);
    return /^[0-9a-f]{32,}$/i.test(o);
  }
  cacheDirNameForUrl(t) {
    let a = (AssetLibrary._cacheNamespace !== "" ? AssetLibrary._cacheNamespace : this.extractUrlHost(t)).replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );
    let s = this.cacheKeyForUrl(t);
    return a !== "" ? `${a}/${s}` : s;
  }
  extractUrlHost(t) {
    let index = t.indexOf("://");
    if (index < 0) return "";
    let a = index + 3;
    let index2 = t.indexOf("/", a);
    return index2 < 0 ? t.substring(a) : t.substring(a, index2);
  }
  cacheKeyForUrl(t) {
    let r = t.split("?")[0] ?? t;
    let a = r.lastIndexOf("/");
    let o = (a >= 0 ? r.substring(a + 1) : r).replace(/[^a-zA-Z0-9._-]/g, "_");
    if (o !== "") return o;
    let d = 0;
    for (let i = 0; i < t.length; i++) {
      d = (d << 5) - d + t.charCodeAt(i);
      d |= 0;
    }
    return String(Math.abs(d));
  }
  onAssetLoaderEvent = __name((t) => {
    let r = t;
    let target = r.target;
    if (target == null || target.url == null) throw new Error("Failed to resolve asset loader from event target.");
    let s = this._assetLoaderStructsByUrl.get(target.url);
    if (s == null) throw new Error(`Asset loader structure was lost! ${target.url}`);
    let o = false;
    if (r.type === AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE) {
      let assetTypeDeclarationByMimeType =
        this.getAssetTypeDeclarationByMimeType(target.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      o = true;
      if (assetTypeDeclarationByMimeType != null) {
        let c = this.assetClass(assetTypeDeclarationByMimeType, target.url);
        c.setUnknownContent(target.content);
        this.setAsset(s.assetName, c, true);
        this.writeCachedAssetData(target.url, assetTypeDeclarationByMimeType.mimeType, target.content, target.bytes);
      }
    } else if (r.type === AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR) {
      o = true;
    }
    s.dispatchEvent(new AssetLoaderEvent(r.type, target.errorCode));
    if (o) {
      this._assetLoaderStructsByUrl.delete(target.url);
      s.dispose();
    }
  }, "onAssetLoaderEvent");
  libraryLoadedHandler = __name((t) => {
    let target = t.target;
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
  loadProgressHandler = __name((t) => {
    this.dispatchEvent(t);
  }, "loadProgressHandler");
  loadErrorHandler = __name((t) => {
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
