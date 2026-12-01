var AdManager = class AdManager extends Component {
  static {
    __name(this, "AdManager");
  }
  static INTERSTITIAL_COMPLETE_CALLBACK = "interstitialCompleted";
  _adWarningLeftBitmap = null;
  _adWarningRightBitmap = null;
  _billboardImageLoaders = new Map();
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), null),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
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
    let e = this.getProperty("ads.domain");
    if (e !== "") {
      Security.loadPolicyFile(`http://${e}/crossdomain.xml`);
    }
    let t = this.getProperty("billboard.adwarning.left.url");
    let r = this.getProperty("billboard.adwarning.right.url");
    let a = this.getProperty("image.library.url");
    if (t !== "" && r !== "") {
      this.loadImageAsset("adWarningL", `${a}${t}`, this.adWarningLeftReady.bind(this));
      this.loadImageAsset("adWarningRight", `${a}${r}`, this.adWarningRightReady.bind(this));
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
      let l = this.assets.getAssetByName(a)?.content;
      if (l instanceof BitmapData) {
        this.dispatchImageAsset(l.clone(), e, t, r, a, s);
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
    let d = new URLRequest(a);
    let c = this.assets.loadAssetFromFile(a, d, "image/png");
    c.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (f) => {
      this.onBillboardImageReady(f);
    });
    c.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (f) => {
      this.onBillboardImageLoadError(f);
    });
  }
  loadImageAsset(e, t, r) {
    let a = new URLRequest(t);
    this.assets
      .loadAssetFromFile(e, a, "image/png")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (o) => {
        r(o);
      });
  }
  onInterstitial(e) {
    let t = e.getParser();
    if (t != null && t.canShowInterstitial) {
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
  adWarningLeftReady(e) {
    let t = e.target;
    let r = this.extractBitmapData(t?.assetLoader.content ?? null);
    if (r != null) {
      this._adWarningLeftBitmap = this.emulateBackgroundTransparency(r);
    }
  }
  adWarningRightReady(e) {
    let t = e.target;
    let r = this.extractBitmapData(t?.assetLoader.content ?? null);
    if (r != null) {
      this._adWarningRightBitmap = this.emulateBackgroundTransparency(r);
    }
  }
  emulateBackgroundTransparency(e) {
    if (e == null) return null;
    let t = new BitmapData(e.width, e.height, true, 0);
    for (let r = 0; r < t.height; r++)
      for (let a = 0; a < t.width; a++) {
        let s = e.getPixel32(a, r);
        if (s !== 4294967295) {
          t.setPixel32(a, r, s);
        }
      }
    return t;
  }
  isValidAdImage(e) {
    return e != null && (e.width > 1 || e.height > 1);
  }
  onBillboardImageReady(e) {
    let t = e.target;
    if (t == null) return;
    let r = this._billboardImageLoaders.get(t.assetName) ?? [];
    this._billboardImageLoaders.delete(t.assetName);
    if (r.length === 0) return;
    let a = this.extractBitmapData(t.assetLoader.content);
    if (this.isValidAdImage(a))
      for (let s of r)
        this.dispatchImageAsset(a.clone(), s.roomId, s.objectId, s.objectCategory, s.imageURL, s.clickURL);
  }
  onBillboardImageLoadError(e) {
    let t = e.target;
    if (t == null) return;
    let r = this._billboardImageLoaders.get(t.assetName) ?? [];
    this._billboardImageLoaders.delete(t.assetName);
    for (let a of r) this.dispatchImageAsset(null, a.roomId, a.objectId, a.objectCategory, a.imageURL, a.clickURL);
  }
  dispatchImageAsset(e, t, r, a, s, o) {
    this.events.dispatchEvent?.(
      new AdEvent(
        AdEvent.ROOM_AD_IMAGE_LOADED,
        t,
        e,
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
