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
  static getPreviewBitmap(habbiconId, small) {
    return this.getInstance().resolvePreviewBitmap(habbiconId, small);
  }
  static getHabbiconNameKey(habbiconId) {
    return this.getInstance().resolveNameLocalizationKey(habbiconId);
  }
  static getCollectionIconBitmap(iconId) {
    return this.getInstance().resolveCollectionIconBitmap(iconId);
  }
  static getOutlinedCollectionIconBitmap(iconId) {
    return this.getInstance().resolveOutlinedCollectionIconBitmap(iconId);
  }
  static getRuntimeAsset(habbiconId) {
    return this.getInstance().resolveRuntimeAsset(habbiconId);
  }
  static getDirection(habbiconId) {
    return this.getInstance().resolveDirection(habbiconId);
  }
  static configure(configuration) {
    this._configuration = configuration;
    this.getInstance().refreshAssetRoot();
  }
  static preload() {
    this.getInstance().ensureLoaded();
  }
  static addEventListener(type, callback) {
    this._events.addEventListener(type, callback);
  }
  static removeEventListener(type, callback) {
    this._events.removeEventListener(type, callback);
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
    let assetRoot = configuration.getProperty(HabbiconAssetManager.HABBICONS_ASSET_ROOT);
    let property = configuration.getProperty(HabbiconAssetManager.HABBICONS_ASSET_HASH);
    return assetRoot == null || assetRoot === ""
      ? this._assetRoot
      : ((assetRoot = this.stripTrailingSlash(assetRoot)),
        property != null && property !== "" && (assetRoot.includes("{hash}") || assetRoot.includes("%hash%"))
          ? (assetRoot = assetRoot.split("{hash}").join(property).split("%hash%").join(property))
          : property != null &&
            property !== "" &&
            !this.endsWithPathSegment(assetRoot, property) &&
            (assetRoot += "/" + property),
        (assetRoot += "/"),
        this._assetRoot !== assetRoot && (this.resetLoadedAssets(), (this._assetRoot = assetRoot)),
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
  stripTrailingSlash(path) {
    for (; path.length > 0 && path.charAt(path.length - 1) === "/";) path = path.substr(0, path.length - 1);
    return path;
  }
  endsWithPathSegment(path, segment) {
    return path === segment || path.lastIndexOf("/" + segment) === path.length - segment.length - 1;
  }
  resolvePreviewBitmap(habbiconId, small) {
    this.ensureLoaded();
    let cachedBitmap = (small ? this._previewBitmapsSmall : this._previewBitmaps).get(habbiconId);
    if (cachedBitmap != null) return cachedBitmap;
    if (!this._jsonLoaded || !this._sheetLoaded || this._spriteSheetBitmap == null) return null;
    let frame = this._previewFrames.get(habbiconId);
    if (frame == null) return null;
    let bitmap = this.extractFrameBitmap(frame);
    if (bitmap == null) return null;
    this._previewBitmaps.set(habbiconId, bitmap);
    if (small) {
      let smallBitmap = BitmapHelper.resampleBitmapData(bitmap, 0.5);
      this._previewBitmapsSmall.set(habbiconId, smallBitmap);
      return smallBitmap;
    }
    return bitmap;
  }
  resolveCollectionIconBitmap(iconId) {
    this.ensureLoaded();
    let cachedBitmap = this._collectionIconBitmaps.get(iconId);
    if (cachedBitmap != null) return cachedBitmap;
    if (!this._jsonLoaded || !this._collectionSheetLoaded || this._collectionSheetBitmap == null) return null;
    let frame = this._collectionIconFrames.get(iconId);
    if (frame == null) return null;
    let bitmap = this.extractFrameBitmapFromSheet(this._collectionSheetBitmap, frame);
    if (bitmap != null) {
      this._collectionIconBitmaps.set(iconId, bitmap);
    }
    return bitmap;
  }
  resolveOutlinedCollectionIconBitmap(iconId) {
    let outlinedBitmap = this._outlinedCollectionIconBitmaps.get(iconId);
    if (outlinedBitmap != null) return outlinedBitmap;
    let bitmap = this.resolveCollectionIconBitmap(iconId);
    return bitmap == null
      ? null
      : ((outlinedBitmap = HabbiconAssetManager.createOutlinedBitmap(
          bitmap,
          HabbiconAssetManager.COLLECTION_ICON_OUTLINE_SIZE,
          HabbiconAssetManager.COLLECTION_ICON_OUTLINE_COLOR,
        )),
        this._outlinedCollectionIconBitmaps.set(iconId, outlinedBitmap),
        outlinedBitmap);
  }
  resolveNameLocalizationKey(habbiconId) {
    this.ensureLoaded();
    return this._nameLocalizationKeys.get(habbiconId) ?? null;
  }
  resolveDirection(habbiconId) {
    this.ensureLoaded();
    return this._habbiconDefinitions.get(habbiconId)?.direction ?? 0;
  }
  resolveRuntimeAsset(habbiconId) {
    this.ensureLoaded();
    let runtimeAsset = this._animatedRuntimeAssets.get(habbiconId);
    if (runtimeAsset != null) return runtimeAsset;
    let definition = this._habbiconDefinitions.get(habbiconId);
    return definition == null
      ? null
      : (definition.animated && this.loadRuntimeAsset(habbiconId, definition),
        (runtimeAsset = this._fallbackRuntimeAssets.get(habbiconId)),
        runtimeAsset == null &&
          ((runtimeAsset = this.buildFallbackRuntimeAsset(habbiconId, definition)),
          runtimeAsset != null && this._fallbackRuntimeAssets.set(habbiconId, runtimeAsset)),
        runtimeAsset ?? null);
  }
  ensureLoaded() {
    if (this._isLoading || (this._jsonLoaded && this._sheetLoaded && this._collectionSheetLoaded) || this._loadFailed)
      return;
    let assetRoot = this.refreshAssetRoot();
    if (assetRoot == null || assetRoot === "") {
      this.markLoadFailed();
      return;
    }
    this._isLoading = true;
    let urlLoader = new URLLoader();
    urlLoader.dataFormat = URLLoaderDataFormat.TEXT;
    urlLoader.addEventListener(FlashEvent.COMPLETE, this.onMetadataLoaded);
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
    urlLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    urlLoader.load(new URLRequest(assetRoot + HabbiconAssetManager.HABBICONS_METADATA_FILE));
    let spritesheetLoader = new URLLoader();
    spritesheetLoader.dataFormat = URLLoaderDataFormat.BINARY;
    spritesheetLoader.addEventListener(FlashEvent.COMPLETE, this.contentLoaderInfo);
    spritesheetLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
    spritesheetLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    spritesheetLoader.load(new URLRequest(assetRoot + HabbiconAssetManager.HABBICONS_SPRITESHEET_FILE));
    let collectionSheetLoader = new URLLoader();
    collectionSheetLoader.dataFormat = URLLoaderDataFormat.BINARY;
    collectionSheetLoader.addEventListener(FlashEvent.COMPLETE, this.onCollectionSheetLoaded);
    collectionSheetLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onCollectionLoadError);
    collectionSheetLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onCollectionSecurityError);
    collectionSheetLoader.load(new URLRequest(assetRoot + HabbiconAssetManager.COLLECTION_ICONS_SPRITESHEET_FILE));
  }
  onMetadataLoaded = __name((event) => {
    let currentTarget = event.currentTarget;
    this.removeTextLoaderListeners(currentTarget);
    try {
      let metadata = JSON.parse(String(currentTarget.data));
      for (let habbicon of Array.isArray(metadata?.habbicons) ? metadata.habbicons : []) {
        if (habbicon == null || habbicon.id == null) continue;
        let habbiconId = Number(habbicon.id) | 0;
        let width = this.normalizeDimension(habbicon.width);
        let height = this.normalizeDimension(habbicon.height);
        this._previewFrames.set(habbiconId, { x: Number(habbicon.x) | 0, y: Number(habbicon.y) | 0, width, height });
        if (habbicon.name != null) {
          this._nameLocalizationKeys.set(habbiconId, String(habbicon.name));
        }
        this._habbiconDefinitions.set(habbiconId, this.buildDefinition(habbicon, width, height));
      }
      for (let collectionIcon of Array.isArray(metadata?.collectionIcons) ? metadata.collectionIcons : [])
        if (!(collectionIcon == null || collectionIcon.id == null)) {
          this._collectionIconFrames.set(Number(collectionIcon.id) | 0, {
            x: Number(collectionIcon.x) | 0,
            y: Number(collectionIcon.y) | 0,
            width: this.normalizeDimension(collectionIcon.width, HabbiconAssetManager.DEFAULT_COLLECTION_ICON_SIZE),
            height: this.normalizeDimension(collectionIcon.height, HabbiconAssetManager.DEFAULT_COLLECTION_ICON_SIZE),
          });
        }
      this._jsonLoaded = true;
      this.checkLoadCompletion();
    } catch {
      this.markLoadFailed();
    }
  }, "onMetadataLoaded");
  decodePngFromLoader(loader) {
    if (!(loader.data instanceof ByteArray)) return null;
    try {
      loader.data.position = 0;
      return new PngBitmapDataDecoder().decode(loader.data);
    } catch {
      return null;
    }
  }
  contentLoaderInfo = __name((event) => {
    let currentTarget = event.currentTarget;
    this.removeImageLoaderListeners(currentTarget);
    let bitmap = this.decodePngFromLoader(currentTarget);
    if (bitmap == null) {
      this.markLoadFailed();
      return;
    }
    this._spriteSheetBitmap = bitmap;
    this._sheetLoaded = true;
    this.checkLoadCompletion();
  }, "contentLoaderInfo");
  onCollectionSheetLoaded = __name((event) => {
    let currentTarget = event.currentTarget;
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
  onLoadError = __name((event) => {
    this.markLoadFailed();
  }, "onLoadError");
  onSecurityError = __name((event) => {
    this.markLoadFailed();
  }, "onSecurityError");
  onCollectionLoadError = __name((event) => {
    this.removeImageLoaderListeners(
      event.currentTarget,
      this.onCollectionSheetLoaded,
      this.onCollectionLoadError,
      this.onCollectionSecurityError,
    );
    this._collectionSheetLoaded = true;
    this.checkLoadCompletion();
  }, "onCollectionLoadError");
  onCollectionSecurityError = __name((event) => {
    this.removeImageLoaderListeners(
      event.currentTarget,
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
  buildDefinition(habbicon, width, height) {
    let frameData = Array.isArray(habbicon.frameData) ? habbicon.frameData : [];
    let animation = habbicon.animation;
    let steps = Array.isArray(animation?.steps) ? animation.steps : [];
    let playbackSpeed = animation?.playbackSpeed != null ? Number(animation.playbackSpeed) : 1;
    if (Number.isNaN(playbackSpeed) || playbackSpeed <= 0) {
      playbackSpeed = 1;
    }
    let animated = (Number(habbicon.frameCount) | 0) > 1 && frameData.length > 0 && steps.length > 0;
    return new HabbiconDefinition(
      width,
      height,
      this.normalizeDirection(habbicon.dir),
      animated,
      !!habbicon.loop,
      this.buildRuntimeFrameDefinitions(frameData, width, height),
      this.buildRuntimeAnimationSteps(steps, playbackSpeed),
    );
  }
  buildRuntimeFrameDefinitions(frameData, width, height) {
    let frames = [];
    for (let frame of frameData ?? [])
      if (frame != null) {
        frames.push({
          id: Number(frame.id) | 0,
          x: Number(frame.x) | 0,
          y: Number(frame.y) | 0,
          width: this.normalizeDimension(frame.width, width),
          height: this.normalizeDimension(frame.height, height),
        });
      }
    frames.sort((first, second) => first.id - second.id);
    return frames;
  }
  buildRuntimeAnimationSteps(steps, playbackSpeed) {
    let animationSteps = [];
    for (let step of steps ?? []) {
      if (step == null || step.enabled === false) continue;
      let durationMs = Math.max(1, Number(step.durationMs) | 0);
      durationMs = Math.max(1, durationMs / playbackSpeed) | 0;
      animationSteps.push({ sourceFrame: Math.max(0, Number(step.sourceFrame) | 0), durationMs });
    }
    return animationSteps;
  }
  buildFallbackRuntimeAsset(habbiconId, habbiconDefinition) {
    let bitmap = this.resolvePreviewBitmap(habbiconId, false);
    let smallBitmap = this.resolvePreviewBitmap(habbiconId, true);
    return bitmap == null
      ? null
      : {
          animated: false,
          loop: false,
          direction: habbiconDefinition.direction | 0,
          baseWidth: bitmap.width,
          baseHeight: bitmap.height,
          frames: [{ bitmap, smallBitmap: smallBitmap ?? bitmap, width: bitmap.width, height: bitmap.height }],
          steps: [{ sourceFrame: 0, durationMs: 0 }],
          playbackDurationMs: 0,
        };
  }
  loadRuntimeAsset(habbiconId, habbiconDefinition) {
    if (
      habbiconDefinition == null ||
      !habbiconDefinition.animated ||
      this._runtimeAssetsLoading.get(habbiconId) ||
      this._animatedRuntimeAssets.get(habbiconId) != null
    )
      return;
    let assetRoot = this.refreshAssetRoot();
    if (assetRoot == null || assetRoot === "") return;
    this._runtimeAssetsLoading.set(habbiconId, true);
    let urlLoader = new URLLoader();
    this._runtimeLoaderIds.set(urlLoader, habbiconId);
    urlLoader.dataFormat = URLLoaderDataFormat.BINARY;
    urlLoader.addEventListener(FlashEvent.COMPLETE, this.onRuntimeAssetLoaded);
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onRuntimeLoadError);
    urlLoader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onRuntimeSecurityError);
    urlLoader.load(new URLRequest(assetRoot + HabbiconAssetManager.HABBICONS_ANIMATION_PATH + habbiconId + ".png"));
  }
  onRuntimeAssetLoaded = __name((event) => {
    let currentTarget = event.currentTarget;
    let bitmap = currentTarget != null ? this.decodePngFromLoader(currentTarget) : null;
    let habbiconId = this._runtimeLoaderIds.get(currentTarget) ?? 0;
    let definition = this._habbiconDefinitions.get(habbiconId);
    this.removeImageLoaderListeners(
      currentTarget,
      this.onRuntimeAssetLoaded,
      this.onRuntimeLoadError,
      this.onRuntimeSecurityError,
    );
    this._runtimeAssetsLoading.delete(habbiconId);
    !(bitmap == null || definition == null) &&
      this._animatedRuntimeAssets.set(habbiconId, this.buildAnimatedRuntimeAsset(definition, bitmap));
  }, "onRuntimeAssetLoaded");
  onRuntimeLoadError = __name((event) => {
    let currentTarget = event.currentTarget;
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
  onRuntimeSecurityError = __name((event) => {
    let currentTarget = event.currentTarget;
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
    let frames = [];
    let playbackDurationMs = 0;
    for (let frameDefinition of habbiconDefinition.frames) {
      let bitmap = this.extractFrameBitmapFromSheet(bitmapData, frameDefinition);
      if (bitmap == null) continue;
      let smallBitmap = BitmapHelper.resampleBitmapData(bitmap, 0.5);
      frames.push({ bitmap, smallBitmap, width: bitmap.width, height: bitmap.height });
    }
    if (frames.length === 0) return null;
    for (let step of habbiconDefinition.steps) playbackDurationMs += Math.max(1, step.durationMs | 0);
    return {
      animated: true,
      loop: !!habbiconDefinition.loop,
      direction: habbiconDefinition.direction | 0,
      baseWidth: habbiconDefinition.previewWidth | 0,
      baseHeight: habbiconDefinition.previewHeight | 0,
      frames,
      steps: habbiconDefinition.steps?.length > 0 ? habbiconDefinition.steps : [{ sourceFrame: 0, durationMs: 0 }],
      playbackDurationMs,
    };
  }
  extractFrameBitmap(frame) {
    return this.extractFrameBitmapFromSheet(this._spriteSheetBitmap, frame);
  }
  extractFrameBitmapFromSheet(bitmapData, frame) {
    let validRectForSheet = this.createValidRectForSheet(
      bitmapData,
      frame.x | 0,
      frame.y | 0,
      frame.width | 0,
      frame.height | 0,
    );
    if (validRectForSheet == null || bitmapData == null) return null;
    let frameBitmap = new BitmapData(validRectForSheet.width, validRectForSheet.height, true, 0);
    frameBitmap.copyPixels(bitmapData, validRectForSheet, new FlashPoint(), null, null, true);
    return frameBitmap;
  }
  static createOutlinedBitmap(bitmapData, outlineSize, outlineColor) {
    let outlinedBitmap = new BitmapData(
      bitmapData.width + outlineSize * 2,
      bitmapData.height + outlineSize * 2,
      true,
      0,
    );
    let outlineStamp = new BitmapData(bitmapData.width, bitmapData.height, true, outlineColor);
    let flashPoint = new FlashPoint();
    outlineStamp.copyChannel(bitmapData, bitmapData.rect, flashPoint, BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    for (let i = -outlineSize; i <= outlineSize; i++)
      for (let j = -outlineSize; j <= outlineSize; j++)
        if (!(i === 0 && j === 0)) {
          flashPoint.x = outlineSize + i;
          flashPoint.y = outlineSize + j;
          outlinedBitmap.copyPixels(outlineStamp, outlineStamp.rect, flashPoint, null, null, true);
        }
    outlinedBitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(outlineSize, outlineSize), null, null, true);
    outlineStamp.dispose();
    return outlinedBitmap;
  }
  createValidRectForSheet(bitmapData, x, y, width, height) {
    if (bitmapData == null) return null;
    let rect = new FlashRectangle(x, bitmapData.height - y - height, width, height);
    return this.isRectWithinBitmap(bitmapData, rect)
      ? rect
      : ((rect = new FlashRectangle(x, y, width, height)), this.isRectWithinBitmap(bitmapData, rect) ? rect : null);
  }
  isRectWithinBitmap(bitmapData, rect) {
    return (
      bitmapData != null &&
      rect.x >= 0 &&
      rect.y >= 0 &&
      rect.right <= bitmapData.width &&
      rect.bottom <= bitmapData.height
    );
  }
  normalizeDimension(value, defaultSize = HabbiconAssetManager.DEFAULT_FRAME_SIZE) {
    let dimension = Number(value) | 0;
    return dimension > 0 ? dimension : defaultSize;
  }
  normalizeDirection(value) {
    let direction = Number(value) | 0;
    return direction < 0 ? -1 : direction > 0 ? 1 : 0;
  }
  removeTextLoaderListeners(urlLoader) {
    if (urlLoader != null) {
      urlLoader.removeEventListener(FlashEvent.COMPLETE, this.onMetadataLoaded);
      urlLoader.removeEventListener(IOErrorEvent.IO_ERROR, this.onLoadError);
      urlLoader.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    }
  }
  removeImageLoaderListeners(
    loader,
    completeListener = this.contentLoaderInfo,
    errorListener = this.onLoadError,
    securityErrorListener = this.onSecurityError,
  ) {
    if (loader != null) {
      loader.removeEventListener(FlashEvent.COMPLETE, completeListener);
      loader.removeEventListener(IOErrorEvent.IO_ERROR, errorListener);
      loader.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, securityErrorListener);
    }
  }
};
