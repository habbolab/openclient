var AdManager = class AdManager extends Component {
  static {
    __name(this, "AdManager");
  }
  static INTERSTITIAL_COMPLETE_CALLBACK = "interstitialCompleted";
  _adWarningLeftBitmap = null;
  _adWarningRightBitmap = null;
  _billboardImageLoaders = new Map();
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), null),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    if (this._communicationManager == null) return;
    this._interstitialMessageEvent = this._communicationManager.addHabboConnectionMessageEvent(
      new InterstitialMessageEvent((s) => {
        this.onInterstitial(s);
      }),
    );
    let property = this.getProperty("ads.domain");
    if (property !== "") {
      Security.loadPolicyFile(`http://${property}/crossdomain.xml`);
    }
    let property2 = this.getProperty("billboard.adwarning.left.url");
    let property3 = this.getProperty("billboard.adwarning.right.url");
    let a = this.getProperty("image.library.url");
    if (property2 !== "" && property3 !== "") {
      this.loadImageAsset("adWarningL", `${a}${property2}`, this.adWarningLeftReady.bind(this));
      this.loadImageAsset("adWarningRight", `${a}${property3}`, this.adWarningRightReady.bind(this));
    }
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(AdManager.INTERSTITIAL_COMPLETE_CALLBACK, (...s) => {
        this.interstitialCompleteCallback(String(s[0] ?? ""));
      });
    }
  }
  dispose() {
    if (!this.disposed) {
      this._billboardImageLoaders.clear();
      if (this._communicationManager != null && this._interstitialMessageEvent != null) {
        this._communicationManager.removeHabboConnectionMessageEvent(this._interstitialMessageEvent);
        this._interstitialMessageEvent = null;
      }
      if (this._adWarningLeftBitmap != null) {
        this._adWarningLeftBitmap.dispose();
        this._adWarningLeftBitmap = null;
      }
      if (this._adWarningRightBitmap != null) {
        this._adWarningRightBitmap.dispose();
        this._adWarningRightBitmap = null;
      }
      this._catalog = null;
      this._sessionDataManager = null;
      this._communicationManager = null;
      super.dispose();
    }
  }
  showInterstitial() {
    if (!this.getBoolean("interstitials.2016.enabled")) {
      this.noInterstitialAvailable();
      return;
    }
    this._communicationManager?.connection?.send(new GetInterstitialMessageComposer());
  }
  interstitialCompleteCallback(e) {
    this.events.dispatchEvent?.(new InterstitialEvent(InterstitialEvent.INTERSTITIAL_COMPLETE, e));
  }
  loadRoomAdImage(e, t, r, a, s) {
    if (a == null || a.length === 0) return;
    if (this.assets.hasAsset(a)) {
      let content = this.assets.getAssetByName(a)?.content;
      if (content instanceof BitmapData) {
        this.dispatchImageAsset(content.clone(), e, t, r, a, s);
      }
      return;
    }
    let o = this._billboardImageLoaders.get(a);
    if (o == null) {
      o = [];
      this._billboardImageLoaders.set(a, o);
    }
    if (o.some((f) => f.roomId === e && f.objectId === t && f.objectCategory === r)) return;
    o.push(new AdImageRequest(e, a, s, t, r));
    let urlRequest = new URLRequest(a);
    let assetFromFile = this.assets.loadAssetFromFile(a, urlRequest, "image/png");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (f) => {
      this.onBillboardImageReady(f);
    });
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (f) => {
      this.onBillboardImageLoadError(f);
    });
  }
  loadImageAsset(e, t, r) {
    let urlRequest = new URLRequest(t);
    this.assets
      .loadAssetFromFile(e, urlRequest, "image/png")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (o) => {
        r(o);
      });
  }
  onInterstitial(interstitialMessageEvent) {
    let parser = interstitialMessageEvent.getParser();
    if (parser != null && parser.canShowInterstitial) {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.showInterstitial");
        this.events.dispatchEvent?.(new InterstitialEvent(InterstitialEvent.INTERSTITIAL_SHOW));
      } else {
        this.noInterstitialAvailable();
      }
    } else {
      this.noInterstitialAvailable();
    }
  }
  noInterstitialAvailable() {
    this.events.dispatchEvent?.(new InterstitialEvent(InterstitialEvent.INTERSTITIAL_NOT_SHOWN));
  }
  adWarningLeftReady(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    let r = this.extractBitmapData(target?.assetLoader.content ?? null);
    if (r != null) {
      this._adWarningLeftBitmap = this.emulateBackgroundTransparency(r);
    }
  }
  adWarningRightReady(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    let r = this.extractBitmapData(target?.assetLoader.content ?? null);
    if (r != null) {
      this._adWarningRightBitmap = this.emulateBackgroundTransparency(r);
    }
  }
  emulateBackgroundTransparency(bitmapData) {
    if (bitmapData == null) return null;
    let bitmapData2 = new BitmapData(bitmapData.width, bitmapData.height, true, 0);
    for (let i = 0; i < bitmapData2.height; i++)
      for (let j = 0; j < bitmapData2.width; j++) {
        let pixel32 = bitmapData.getPixel32(j, i);
        if (pixel32 !== 4294967295) {
          bitmapData2.setPixel32(j, i, pixel32);
        }
      }
    return bitmapData2;
  }
  isValidAdImage(bitmap) {
    return bitmap != null && (bitmap.width > 1 || bitmap.height > 1);
  }
  onBillboardImageReady(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    if (target == null) return;
    let r = this._billboardImageLoaders.get(target.assetName) ?? [];
    this._billboardImageLoaders.delete(target.assetName);
    if (r.length === 0) return;
    let a = this.extractBitmapData(target.assetLoader.content);
    if (this.isValidAdImage(a))
      for (let s of r)
        this.dispatchImageAsset(a.clone(), s.roomId, s.objectId, s.objectCategory, s.imageURL, s.clickURL);
  }
  onBillboardImageLoadError(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    if (target == null) return;
    let r = this._billboardImageLoaders.get(target.assetName) ?? [];
    this._billboardImageLoaders.delete(target.assetName);
    for (let a of r) this.dispatchImageAsset(null, a.roomId, a.objectId, a.objectCategory, a.imageURL, a.clickURL);
  }
  dispatchImageAsset(bitmapData, t, r, a, s, o) {
    this.events.dispatchEvent?.(
      new AdEvent(
        AdEvent.ROOM_AD_IMAGE_LOADED,
        t,
        bitmapData,
        s,
        o,
        this._adWarningLeftBitmap,
        this._adWarningRightBitmap,
        r,
        a,
      ),
    );
  }
  extractBitmapData(e) {
    return e instanceof BitmapData
      ? e
      : e instanceof Bitmap || this.hasBitmapDataProperty(e)
        ? e.bitmapData
        : this.hasContentProperty(e)
          ? this.extractBitmapData(e.content)
          : null;
  }
  hasBitmapDataProperty(e) {
    return typeof e == "object" && e != null && "bitmapData" in e;
  }
  hasContentProperty(e) {
    return typeof e == "object" && e != null && "content" in e;
  }
};
