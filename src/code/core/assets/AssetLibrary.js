var AssetLibrary = class AssetLibrary extends EventDispatcherWrapper {
  constructor(t, r = xmlFactory("")) {
    super();
    this._name = t;
    this._manifest = r;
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
  loadFromFile(t, r = true) {
    if (this._file === t.url && this._isReady) {
      if (!this._fetchContentsOnLoad && r && this._resource != null) {
        this.loadFromResource(this._manifest, this._resource);
      }
      this._fetchContentsOnLoad = r;
      this.dispatchEvent(new FlashEvent(AssetLibrary.ASSET_LIBRARY_READY));
      return;
    }
    if (this._loader !== t) {
      this.detachLibraryLoader();
      this._loader = t;
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
      this._loader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
    }
    this._fetchContentsOnLoad = r;
    this._file = t.url;
  }
  loadFromResource(t, r) {
    this._manifest = t ?? "";
    this._resource = r;
    let a = getAttachedBundle(r);
    this.disposeLoadedAssets(false);
    return a != null
      ? (this.loadFromBundle(a), (this._isReady = true), true)
      : this.fetchLibraryContents(this._manifest, r)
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
      let a = this._loader.getDefinition(t);
      if (a != null) {
        this._loadedClasses.set(t, a);
        return a;
      }
    }
    return null;
  }
  loadAssetFromFile(t, r, a = null, s = -1) {
    if (this.getAssetByName(t) != null) throw new Error(`Asset with name ${t} already exists!`);
    let o = r.url ?? "";
    let d = this._assetLoaderStructsByUrl.get(o);
    if (d != null && d.assetName === t) return d;
    let c = a != null ? this.getAssetTypeDeclarationByMimeType(a, true) : this.solveAssetTypeDeclarationFromUrl(o);
    if (c == null) throw new Error(`Couldn't solve asset type for file ${o}!`);
    let f = this.readCachedAssetData(o);
    let l =
      f != null
        ? new CachedAssetLoader(o, c.mimeType, this.buildCachedContent(c.mimeType, f), f, s)
        : new FetchAssetLoader(c.mimeType, s);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_UNLOAD, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_STATUS, this.onAssetLoaderEvent);
    l.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_OPEN, this.onAssetLoaderEvent);
    let b = new AssetLoaderStruct(t, l);
    this._assetLoaderStructsByUrl.set(o, b);
    l.load(r);
    return b;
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
  getAssetIndex(t) {
    let r = 0;
    for (let a of this._assetsByName.values()) {
      if (a === t) return r;
      r++;
    }
    return -1;
  }
  hasAsset(t) {
    return this._assetsByName.has(t);
  }
  setAsset(t, r, a = true) {
    let s = !this._assetsByName.has(t);
    return (!a && !s) || r == null
      ? false
      : (s && (this._numAssets++, this._assetNameArray.push(t)), this._assetsByName.set(t, r), true);
  }
  createAsset(t, r) {
    if (this.hasAsset(t) || r == null) return null;
    let a = this.assetClass(r, null);
    return this.setAsset(t, a) ? a : (a.dispose(), null);
  }
  removeAsset(t) {
    for (let [r, a] of this._assetsByName.entries())
      if (a === t) {
        this._assetsByName.delete(r);
        let s = this._assetNameArray.indexOf(r);
        if (s >= 0) {
          this._assetNameArray.splice(s, 1);
        }
        this._numAssets--;
        return t;
      }
    return null;
  }
  registerAssetTypeDeclaration(t, r = true) {
    let a = r ? AssetLibrary._sharedListOfTypesByMime : this._localListOfTypesByMime;
    if (a == null) throw new Error("Asset type registry has not been initialized.");
    if (a.has(t.mimeType)) throw new Error(`Asset type ${t.mimeType} already registered!`);
    a.set(t.mimeType, t);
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
      let a =
        this.getAssetTypeDeclarationByMimeType(r.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      if (a == null) continue;
      let s = this.assetClass(a, this._file);
      s.setUnknownContent(toByteArrayContent(r.content));
      if (r.params != null && Object.keys(r.params).length > 0) {
        s.setParamsDesc(r.params);
      }
      this.setAsset(r.name, s, true);
    }
    this.registerSpritesheetFrames(t);
    for (let r of t.aliases) {
      let a = this.getAssetByName(r.ref);
      if (a == null) continue;
      let s = this.getAssetTypeDeclarationByMimeType(r.mimeType ?? getAssetMimeType(a), true) ?? a.declaration;
      if (s == null) continue;
      let o = this.assetClass(s, this._file);
      this.copyAliasSourceAsset(o, a);
      if (r.params != null && Object.keys(r.params).length > 0) {
        o.setParamsDesc(r.params);
      }
      this.setAsset(r.name, o, true);
    }
  }
  registerSpritesheetFrames(t) {
    for (let r of getBundleAssets(t)) {
      if (!isSpritesheetAssetData(r.content)) continue;
      let a = r.content;
      let s = a.spritesheet?.meta?.image ?? "";
      if (s === "") continue;
      let o = this.getAssetByName(s);
      if (!(o instanceof BitmapDataAsset)) continue;
      let d = o.declaration ?? this.getAssetTypeDeclarationByMimeType("image/png", true);
      if (d == null) continue;
      let c = a.name ?? stripFileExtension(s);
      let f = a.assets ?? {};
      let l = a.spritesheet?.frames ?? {};
      let b = new Map(Object.entries(f));
      for (let _ of Object.keys(f)) {
        let u = resolveAssetSourceName(f, _);
        if (!b.has(u) && this.getAssetByName(u) == null) {
          b.set(u, {});
        }
      }
      for (let [_, u] of b) {
        let p = resolveAssetSourceName(f, _);
        let m = findSpritesheetFrame(l, c, p, s);
        if (m == null) continue;
        let v = this.assetClass(d, this._file);
        let w = Math.trunc(m.sourceSize?.w ?? m.frame.w);
        let I = Math.trunc(m.sourceSize?.h ?? m.frame.h);
        let C = adjustOffsetForFlip(Math.trunc(u.x ?? 0), w, u.flipH === true);
        let E = adjustOffsetForFlip(Math.trunc(u.y ?? 0), I, u.flipV === true);
        let R = {
          offset: `${C},${E}`,
          region: `0,0,${w},${I}`,
          sourceRegion: `${m.frame.x},${m.frame.y},${m.frame.w},${m.frame.h}`,
        };
        if (m.spriteSourceSize != null) {
          R.spriteSourceSize = `${Math.trunc(m.spriteSourceSize.x ?? 0)},${Math.trunc(m.spriteSourceSize.y ?? 0)},${Math.trunc(m.spriteSourceSize.w ?? m.frame.w)},${Math.trunc(m.spriteSourceSize.h ?? m.frame.h)}`;
        }
        if (m.sourceSize != null) {
          R.sourceSize = `${Math.trunc(m.sourceSize.w ?? m.frame.w)},${Math.trunc(m.sourceSize.h ?? m.frame.h)}`;
        }
        if (u.flipH != null) {
          R.flipH = u.flipH ? "1" : "0";
        }
        if (u.flipV != null) {
          R.flipV = u.flipV ? "1" : "0";
        }
        v.setUnknownContent(o);
        v.setParamsDesc(R);
        this.setAsset(_, v, true);
      }
    }
  }
  fetchLibraryContents(t, r) {
    if (!t) return false;
    let { assets: a, aliases: s } = parseManifestXml(t.toXMLString());
    let o = r;
    for (let d of a) {
      let c = this.getAssetTypeDeclarationByMimeType(d.mimeType, true);
      if (c == null) continue;
      let f = this.assetClass(c, this._file);
      f.setUnknownContent(toByteArrayContent(o[d.name]));
      if (d.params.length > 0) {
        f.setParamsDesc(d.params);
      }
      this.setAsset(d.name, f, true);
    }
    for (let d of s) {
      let c = this.getAssetByName(d.ref);
      if (c == null) continue;
      let f = this.getAssetTypeDeclarationByMimeType(d.mimeType ?? getAssetMimeType(c), true) ?? c.declaration;
      if (f == null) continue;
      let l = this.assetClass(f, this._file);
      this.copyAliasSourceAsset(l, c);
      if (d.params.length > 0) {
        l.setParamsDesc(d.params);
      }
      this.setAsset(d.name, l, true);
    }
    return true;
  }
  assetClass(t, r) {
    let a = t.assetTypeClass;
    return new a(t, r);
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
    let r = getCoreFileProxy();
    let a = this.cacheDirNameForUrl(t);
    if (r == null || !r.cacheFileExists(a)) return null;
    let s = r.readCache(a);
    s.position = 0;
    return s;
  }
  writeCachedAssetData(t, r, a, s) {
    if (!true || !this.shouldCacheAssetUrl(t)) return;
    let o = getCoreFileProxy();
    o?.writeCache(this.cacheDirNameForUrl(t), this.buildCacheFileBytes(r, a, s));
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
    let r = t.indexOf("?");
    let a = r >= 0 ? t.substring(0, r) : t;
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
    let r = t.indexOf("://");
    if (r < 0) return "";
    let a = r + 3;
    let s = t.indexOf("/", a);
    return s < 0 ? t.substring(a) : t.substring(a, s);
  }
  cacheKeyForUrl(t) {
    let r = t.split("?")[0] ?? t;
    let a = r.lastIndexOf("/");
    let o = (a >= 0 ? r.substring(a + 1) : r).replace(/[^a-zA-Z0-9._-]/g, "_");
    if (o !== "") return o;
    let d = 0;
    for (let c = 0; c < t.length; c++) {
      d = (d << 5) - d + t.charCodeAt(c);
      d |= 0;
    }
    return String(Math.abs(d));
  }
  onAssetLoaderEvent = __name((t) => {
    let r = t;
    let a = r.target;
    if (a == null || a.url == null) throw new Error("Failed to resolve asset loader from event target.");
    let s = this._assetLoaderStructsByUrl.get(a.url);
    if (s == null) throw new Error(`Asset loader structure was lost! ${a.url}`);
    let o = false;
    if (r.type === AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE) {
      let d =
        this.getAssetTypeDeclarationByMimeType(a.mimeType, true) ??
        this.getAssetTypeDeclarationByMimeType("application/octet-stream", true);
      o = true;
      if (d != null) {
        let c = this.assetClass(d, a.url);
        c.setUnknownContent(a.content);
        this.setAsset(s.assetName, c, true);
        this.writeCachedAssetData(a.url, d.mimeType, a.content, a.bytes);
      }
    } else if (r.type === AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR) {
      o = true;
    }
    s.dispatchEvent(new AssetLoaderEvent(r.type, a.errorCode));
    if (o) {
      this._assetLoaderStructsByUrl.delete(a.url);
      s.dispose();
    }
  }, "onAssetLoaderEvent");
  libraryLoadedHandler = __name((t) => {
    let a = t.target;
    if (a == null) throw new Error("Failed to resolve LibraryLoader from event target.");
    this._manifest = a.manifest;
    this._resource = a.resource;
    this._file = a.url;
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
