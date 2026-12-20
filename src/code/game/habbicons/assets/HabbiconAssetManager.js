var HabbiconAssetManager = class HabbiconAssetManager {
  static {
    __name(this, "HabbiconAssetManager");
  }
  static HABBICONS_ASSET_ROOT = "habbicons.asset.root";
  static HABBICONS_ASSET_HASH = "habbicons.asset.hash";
  static HABBICONS_METADATA_FILE = "habbicons.json";
  static HABBICONS_SPRITESHEET_FILE = "habbicons_spritesheet.png";
  static COLLECTION_ICONS_SPRITESHEET_FILE = "collection_icons_spritesheet.png";
  static HABBICONS_ANIMATION_PATH = "animation/";
  static DEFAULT_FRAME_SIZE = 40;
  static DEFAULT_COLLECTION_ICON_SIZE = 18;
  static COLLECTION_ICON_OUTLINE_SIZE = 2;
  static COLLECTION_ICON_OUTLINE_COLOR = 4294967295;
  static ASSETS_LOADED = "habbicon_assets_loaded";
  static _instance = null;
  static _configuration = null;
  static _events = new EventDispatcher();
  _isLoading = false;
  _jsonLoaded = false;
  _sheetLoaded = false;
  _collectionSheetLoaded = false;
  _loadFailed = false;
  _previewFrames = new Map();
  _collectionIconFrames = new Map();
  _previewBitmaps = new Map();
  _previewBitmapsSmall = new Map();
  _collectionIconBitmaps = new Map();
  _outlinedCollectionIconBitmaps = new Map();
  _nameLocalizationKeys = new Map();
  _habbiconDefinitions = new Map();
  _fallbackRuntimeAssets = new Map();
  _animatedRuntimeAssets = new Map();
  _runtimeAssetsLoading = new Map();
  _spriteSheetBitmap = null;
  _collectionSheetBitmap = null;
  _assetRoot = null;
  _runtimeLoaderIds = new WeakMap();
  static getPreviewBitmap(e, t) {
    return this.getInstance().resolvePreviewBitmap(e, t);
  }
  static getHabbiconNameKey(e) {
    return this.getInstance().resolveNameLocalizationKey(e);
  }
  static getCollectionIconBitmap(e) {
    return this.getInstance().resolveCollectionIconBitmap(e);
  }
  static getOutlinedCollectionIconBitmap(e) {
    return this.getInstance().resolveOutlinedCollectionIconBitmap(e);
  }
  static getRuntimeAsset(e) {
    return this.getInstance().resolveRuntimeAsset(e);
  }
  static getDirection(e) {
    return this.getInstance().resolveDirection(e);
  }
  static configure(configuration) {
    this._configuration = configuration;
    this.getInstance().refreshAssetRoot();
  }
  static preload() {
    this.getInstance().ensureLoaded();
  }
  static addEventListener(e, callback) {
    this._events.addEventListener(e, callback);
  }
  static removeEventListener(e, callback) {
    this._events.removeEventListener(e, callback);
  }
  static getInstance() {
    if (this._instance == null) {
      this._instance = new HabbiconAssetManager();
    }
    return this._instance;
  }
  refreshAssetRoot() {
    let configuration = HabbiconAssetManager._configuration;
    if (configuration == null) return this._assetRoot;
    let t = configuration.getProperty(HabbiconAssetManager.HABBICONS_ASSET_ROOT);
    let property = configuration.getProperty(HabbiconAssetManager.HABBICONS_ASSET_HASH);
    return t == null || t === ""
      ? this._assetRoot
      : ((t = this.stripTrailingSlash(t)),
        property != null && property !== "" && (t.includes("{hash}") || t.includes("%hash%"))
          ? (t = t.split("{hash}").join(property).split("%hash%").join(property))
          : property != null && property !== "" && !this.endsWithPathSegment(t, property) && (t += "/" + property),
        (t += "/"),
        this._assetRoot !== t && (this.resetLoadedAssets(), (this._assetRoot = t)),
        this._assetRoot);
  }
  resetLoadedAssets() {
    this._isLoading = false;
    this._jsonLoaded = false;
    this._sheetLoaded = false;
    this._collectionSheetLoaded = false;
    this._loadFailed = false;
    this._previewFrames = new Map();
    this._collectionIconFrames = new Map();
    this._previewBitmaps = new Map();
    this._previewBitmapsSmall = new Map();
    this._collectionIconBitmaps = new Map();
    this._outlinedCollectionIconBitmaps = new Map();
    this._nameLocalizationKeys = new Map();
    this._habbiconDefinitions = new Map();
    this._fallbackRuntimeAssets = new Map();
    this._animatedRuntimeAssets = new Map();
    this._runtimeAssetsLoading = new Map();
    this._spriteSheetBitmap = null;
    this._collectionSheetBitmap = null;
  }
  stripTrailingSlash(e) {
    for (; e.length > 0 && e.charAt(e.length - 1) === "/";) e = e.substr(0, e.length - 1);
    return e;
  }
  endsWithPathSegment(e, t) {
    return e === t || e.lastIndexOf("/" + t) === e.length - t.length - 1;
  }
  resolvePreviewBitmap(e, t) {
    this.ensureLoaded();
    let r = (t ? this._previewBitmapsSmall : this._previewBitmaps).get(e);
    if (r != null) return r;
    if (!this._jsonLoaded || !this._sheetLoaded || this._spriteSheetBitmap == null) return null;
    let a = this._previewFrames.get(e);
    if (a == null) return null;
    let s = this.extractFrameBitmap(a);
    if (s == null) return null;
    this._previewBitmaps.set(e, s);
    if (t) {
      let o = BitmapHelper.resampleBitmapData(s, 0.5);
      this._previewBitmapsSmall.set(e, o);
      return o;
    }
    return s;
  }
  resolveCollectionIconBitmap(e) {
    this.ensureLoaded();
    let t = this._collectionIconBitmaps.get(e);
    if (t != null) return t;
    if (!this._jsonLoaded || !this._collectionSheetLoaded || this._collectionSheetBitmap == null) return null;
    let r = this._collectionIconFrames.get(e);
    if (r == null) return null;
    let a = this.extractFrameBitmapFromSheet(this._collectionSheetBitmap, r);
    if (a != null) {
      this._collectionIconBitmaps.set(e, a);
    }
    return a;
  }
  resolveOutlinedCollectionIconBitmap(e) {
    let t = this._outlinedCollectionIconBitmaps.get(e);
    if (t != null) return t;
    let r = this.resolveCollectionIconBitmap(e);
    return r == null
      ? null
      : ((t = HabbiconAssetManager.createOutlinedBitmap(
          r,
          HabbiconAssetManager.COLLECTION_ICON_OUTLINE_SIZE,
          HabbiconAssetManager.COLLECTION_ICON_OUTLINE_COLOR,
        )),
        this._outlinedCollectionIconBitmaps.set(e, t),
        t);
  }
  resolveNameLocalizationKey(e) {
    this.ensureLoaded();
    return this._nameLocalizationKeys.get(e) ?? null;
  }
  resolveDirection(e) {
    this.ensureLoaded();
    return this._habbiconDefinitions.get(e)?.direction ?? 0;
  }
  resolveRuntimeAsset(e) {
    this.ensureLoaded();
    let t = this._animatedRuntimeAssets.get(e);
    if (t != null) return t;
    let r = this._habbiconDefinitions.get(e);
    return r == null
      ? null
      : (r.animated && this.loadRuntimeAsset(e, r),
        (t = this._fallbackRuntimeAssets.get(e)),
        t == null && ((t = this.buildFallbackRuntimeAsset(e, r)), t != null && this._fallbackRuntimeAssets.set(e, t)),
        t ?? null);
  }
  ensureLoaded() {
    if (this._isLoading || (this._jsonLoaded && this._sheetLoaded && this._collectionSheetLoaded) || this._loadFailed)
      return;
    let e = this.refreshAssetRoot();
    if (e == null || e === "") {
      this.markLoadFailed();
      return;
    }
    this._isLoading = true;
    let urlLoader = new URLLoader();
    urlLoader.dataFormat = URLLoaderDataFormat.TEXT;
    urlLoader.addEventListener(FlashEvent.COMPLETE, this.onMetadataLoaded);
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
    urlLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    urlLoader.load(new URLRequest(e + HabbiconAssetManager.HABBICONS_METADATA_FILE));
    let urlLoader2 = new URLLoader();
    urlLoader2.dataFormat = URLLoaderDataFormat.BINARY;
    urlLoader2.addEventListener(FlashEvent.COMPLETE, this.contentLoaderInfo);
    urlLoader2.addEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
    urlLoader2.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    urlLoader2.load(new URLRequest(e + HabbiconAssetManager.HABBICONS_SPRITESHEET_FILE));
    let urlLoader3 = new URLLoader();
    urlLoader3.dataFormat = URLLoaderDataFormat.BINARY;
    urlLoader3.addEventListener(FlashEvent.COMPLETE, this.onCollectionSheetLoaded);
    urlLoader3.addEventListener(IOErrorEvent.IO_ERROR, this.onCollectionLoadError);
    urlLoader3.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onCollectionSecurityError);
    urlLoader3.load(new URLRequest(e + HabbiconAssetManager.COLLECTION_ICONS_SPRITESHEET_FILE));
  }
  onMetadataLoaded = __name((e) => {
    let currentTarget = e.currentTarget;
    this.removeTextLoaderListeners(currentTarget);
    try {
      let r = JSON.parse(String(currentTarget.data));
      for (let a of Array.isArray(r?.habbicons) ? r.habbicons : []) {
        if (a == null || a.id == null) continue;
        let s = Number(a.id) | 0;
        let o = this.normalizeDimension(a.width);
        let d = this.normalizeDimension(a.height);
        this._previewFrames.set(s, { x: Number(a.x) | 0, y: Number(a.y) | 0, width: o, height: d });
        if (a.name != null) {
          this._nameLocalizationKeys.set(s, String(a.name));
        }
        this._habbiconDefinitions.set(s, this.buildDefinition(a, o, d));
      }
      for (let a of Array.isArray(r?.collectionIcons) ? r.collectionIcons : [])
        if (!(a == null || a.id == null)) {
          this._collectionIconFrames.set(Number(a.id) | 0, {
            x: Number(a.x) | 0,
            y: Number(a.y) | 0,
            width: this.normalizeDimension(a.width, HabbiconAssetManager.DEFAULT_COLLECTION_ICON_SIZE),
            height: this.normalizeDimension(a.height, HabbiconAssetManager.DEFAULT_COLLECTION_ICON_SIZE),
          });
        }
      this._jsonLoaded = true;
      this.checkLoadCompletion();
    } catch {
      this.markLoadFailed();
    }
  }, "onMetadataLoaded");
  decodePngFromLoader(e) {
    if (!(e.data instanceof ByteArray)) return null;
    try {
      e.data.position = 0;
      return new PngBitmapDataDecoder().decode(e.data);
    } catch {
      return null;
    }
  }
  contentLoaderInfo = __name((e) => {
    let currentTarget = e.currentTarget;
    this.removeImageLoaderListeners(currentTarget);
    let r = this.decodePngFromLoader(currentTarget);
    if (r == null) {
      this.markLoadFailed();
      return;
    }
    this._spriteSheetBitmap = r;
    this._sheetLoaded = true;
    this.checkLoadCompletion();
  }, "contentLoaderInfo");
  onCollectionSheetLoaded = __name((e) => {
    let currentTarget = e.currentTarget;
    this.removeImageLoaderListeners(
      currentTarget,
      this.onCollectionSheetLoaded,
      this.onCollectionLoadError,
      this.onCollectionSecurityError,
    );
    this._collectionSheetBitmap = this.decodePngFromLoader(currentTarget);
    this._collectionSheetBitmap == null;
    this._collectionSheetLoaded = true;
    this.checkLoadCompletion();
  }, "onCollectionSheetLoaded");
  onLoadError = __name((e) => {
    this.markLoadFailed();
  }, "onLoadError");
  onSecurityError = __name((e) => {
    this.markLoadFailed();
  }, "onSecurityError");
  onCollectionLoadError = __name((e) => {
    this.removeImageLoaderListeners(
      e.currentTarget,
      this.onCollectionSheetLoaded,
      this.onCollectionLoadError,
      this.onCollectionSecurityError,
    );
    this._collectionSheetLoaded = true;
    this.checkLoadCompletion();
  }, "onCollectionLoadError");
  onCollectionSecurityError = __name((e) => {
    this.removeImageLoaderListeners(
      e.currentTarget,
      this.onCollectionSheetLoaded,
      this.onCollectionLoadError,
      this.onCollectionSecurityError,
    );
    this._collectionSheetLoaded = true;
    this.checkLoadCompletion();
  }, "onCollectionSecurityError");
  markLoadFailed() {
    this._isLoading = false;
    this._loadFailed = true;
  }
  checkLoadCompletion() {
    if (this._jsonLoaded && this._sheetLoaded && this._collectionSheetLoaded) {
      this._isLoading = false;
      HabbiconAssetManager._events.dispatchEvent(new FlashEvent(HabbiconAssetManager.ASSETS_LOADED));
    }
  }
  buildDefinition(e, t, r) {
    let a = Array.isArray(e.frameData) ? e.frameData : [];
    let animation = e.animation;
    let o = Array.isArray(animation?.steps) ? animation.steps : [];
    let d = animation?.playbackSpeed != null ? Number(animation.playbackSpeed) : 1;
    if (Number.isNaN(d) || d <= 0) {
      d = 1;
    }
    let c = (Number(e.frameCount) | 0) > 1 && a.length > 0 && o.length > 0;
    return new HabbiconDefinition(
      t,
      r,
      this.normalizeDirection(e.dir),
      c,
      !!e.loop,
      this.buildRuntimeFrameDefinitions(a, t, r),
      this.buildRuntimeAnimationSteps(o, d),
    );
  }
  buildRuntimeFrameDefinitions(e, t, r) {
    let a = [];
    for (let s of e ?? [])
      if (s != null) {
        a.push({
          id: Number(s.id) | 0,
          x: Number(s.x) | 0,
          y: Number(s.y) | 0,
          width: this.normalizeDimension(s.width, t),
          height: this.normalizeDimension(s.height, r),
        });
      }
    a.sort((s, o) => s.id - o.id);
    return a;
  }
  buildRuntimeAnimationSteps(e, t) {
    let r = [];
    for (let a of e ?? []) {
      if (a == null || a.enabled === false) continue;
      let s = Math.max(1, Number(a.durationMs) | 0);
      s = Math.max(1, s / t) | 0;
      r.push({ sourceFrame: Math.max(0, Number(a.sourceFrame) | 0), durationMs: s });
    }
    return r;
  }
  buildFallbackRuntimeAsset(e, habbiconDefinition) {
    let r = this.resolvePreviewBitmap(e, false);
    let a = this.resolvePreviewBitmap(e, true);
    return r == null
      ? null
      : {
          animated: false,
          loop: false,
          direction: habbiconDefinition.direction | 0,
          baseWidth: r.width,
          baseHeight: r.height,
          frames: [{ bitmap: r, smallBitmap: a ?? r, width: r.width, height: r.height }],
          steps: [{ sourceFrame: 0, durationMs: 0 }],
          playbackDurationMs: 0,
        };
  }
  loadRuntimeAsset(e, habbiconDefinition) {
    if (
      habbiconDefinition == null ||
      !habbiconDefinition.animated ||
      this._runtimeAssetsLoading.get(e) ||
      this._animatedRuntimeAssets.get(e) != null
    )
      return;
    let r = this.refreshAssetRoot();
    if (r == null || r === "") return;
    this._runtimeAssetsLoading.set(e, true);
    let urlLoader = new URLLoader();
    this._runtimeLoaderIds.set(urlLoader, e);
    urlLoader.dataFormat = URLLoaderDataFormat.BINARY;
    urlLoader.addEventListener(FlashEvent.COMPLETE, this.onRuntimeAssetLoaded);
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onRuntimeLoadError);
    urlLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onRuntimeSecurityError);
    urlLoader.load(new URLRequest(r + HabbiconAssetManager.HABBICONS_ANIMATION_PATH + e + ".png"));
  }
  onRuntimeAssetLoaded = __name((e) => {
    let currentTarget = e.currentTarget;
    let r = currentTarget != null ? this.decodePngFromLoader(currentTarget) : null;
    let a = this._runtimeLoaderIds.get(currentTarget) ?? 0;
    let s = this._habbiconDefinitions.get(a);
    this.removeImageLoaderListeners(
      currentTarget,
      this.onRuntimeAssetLoaded,
      this.onRuntimeLoadError,
      this.onRuntimeSecurityError,
    );
    this._runtimeAssetsLoading.delete(a);
    !(r == null || s == null) && this._animatedRuntimeAssets.set(a, this.buildAnimatedRuntimeAsset(s, r));
  }, "onRuntimeAssetLoaded");
  onRuntimeLoadError = __name((e) => {
    let currentTarget = e.currentTarget;
    if (currentTarget != null) {
      this.removeImageLoaderListeners(
        currentTarget,
        this.onRuntimeAssetLoaded,
        this.onRuntimeLoadError,
        this.onRuntimeSecurityError,
      );
      this._runtimeAssetsLoading.delete(this._runtimeLoaderIds.get(currentTarget) ?? 0);
    }
  }, "onRuntimeLoadError");
  onRuntimeSecurityError = __name((e) => {
    let currentTarget = e.currentTarget;
    if (currentTarget != null) {
      this.removeImageLoaderListeners(
        currentTarget,
        this.onRuntimeAssetLoaded,
        this.onRuntimeLoadError,
        this.onRuntimeSecurityError,
      );
      this._runtimeAssetsLoading.delete(this._runtimeLoaderIds.get(currentTarget) ?? 0);
    }
  }, "onRuntimeSecurityError");
  buildAnimatedRuntimeAsset(habbiconDefinition, bitmapData) {
    if (
      habbiconDefinition == null ||
      bitmapData == null ||
      habbiconDefinition.frames == null ||
      habbiconDefinition.frames.length === 0
    )
      return null;
    let r = [];
    let a = 0;
    for (let s of habbiconDefinition.frames) {
      let o = this.extractFrameBitmapFromSheet(bitmapData, s);
      if (o == null) continue;
      let d = BitmapHelper.resampleBitmapData(o, 0.5);
      r.push({ bitmap: o, smallBitmap: d, width: o.width, height: o.height });
    }
    if (r.length === 0) return null;
    for (let s of habbiconDefinition.steps) a += Math.max(1, s.durationMs | 0);
    return {
      animated: true,
      loop: !!habbiconDefinition.loop,
      direction: habbiconDefinition.direction | 0,
      baseWidth: habbiconDefinition.previewWidth | 0,
      baseHeight: habbiconDefinition.previewHeight | 0,
      frames: r,
      steps: habbiconDefinition.steps?.length > 0 ? habbiconDefinition.steps : [{ sourceFrame: 0, durationMs: 0 }],
      playbackDurationMs: a,
    };
  }
  extractFrameBitmap(e) {
    return this.extractFrameBitmapFromSheet(this._spriteSheetBitmap, e);
  }
  extractFrameBitmapFromSheet(bitmapData, t) {
    let validRectForSheet = this.createValidRectForSheet(bitmapData, t.x | 0, t.y | 0, t.width | 0, t.height | 0);
    if (validRectForSheet == null || bitmapData == null) return null;
    let bitmapData2 = new BitmapData(validRectForSheet.width, validRectForSheet.height, true, 0);
    bitmapData2.copyPixels(bitmapData, validRectForSheet, new FlashPoint(), null, null, true);
    return bitmapData2;
  }
  static createOutlinedBitmap(bitmapData, t, r) {
    let bitmapData2 = new BitmapData(bitmapData.width + t * 2, bitmapData.height + t * 2, true, 0);
    let bitmapData3 = new BitmapData(bitmapData.width, bitmapData.height, true, r);
    let flashPoint = new FlashPoint();
    bitmapData3.copyChannel(bitmapData, bitmapData.rect, flashPoint, BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    for (let i = -t; i <= t; i++)
      for (let j = -t; j <= t; j++)
        if (!(i === 0 && j === 0)) {
          flashPoint.x = t + i;
          flashPoint.y = t + j;
          bitmapData2.copyPixels(bitmapData3, bitmapData3.rect, flashPoint, null, null, true);
        }
    bitmapData2.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(t, t), null, null, true);
    bitmapData3.dispose();
    return bitmapData2;
  }
  createValidRectForSheet(bitmapData, t, r, a, s) {
    if (bitmapData == null) return null;
    let o = new FlashRectangle(t, bitmapData.height - r - s, a, s);
    return this.isRectWithinBitmap(bitmapData, o)
      ? o
      : ((o = new FlashRectangle(t, r, a, s)), this.isRectWithinBitmap(bitmapData, o) ? o : null);
  }
  isRectWithinBitmap(bitmapData, t) {
    return bitmapData != null && t.x >= 0 && t.y >= 0 && t.right <= bitmapData.width && t.bottom <= bitmapData.height;
  }
  normalizeDimension(e, t = HabbiconAssetManager.DEFAULT_FRAME_SIZE) {
    let r = Number(e) | 0;
    return r > 0 ? r : t;
  }
  normalizeDirection(e) {
    let t = Number(e) | 0;
    return t < 0 ? -1 : t > 0 ? 1 : 0;
  }
  removeTextLoaderListeners(urlLoader) {
    if (urlLoader != null) {
      urlLoader.removeEventListener(FlashEvent.COMPLETE, this.onMetadataLoaded);
      urlLoader.removeEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
      urlLoader.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    }
  }
  removeImageLoaderListeners(loader, t = this.contentLoaderInfo, r = this.onLoadError, a = this.onSecurityError) {
    if (loader != null) {
      loader.removeEventListener(FlashEvent.COMPLETE, t);
      loader.removeEventListener(IOErrorEvent.IO_ERROR, r);
      loader.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, a);
    }
  }
};
