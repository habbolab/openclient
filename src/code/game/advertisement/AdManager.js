var AdManager = class AdManager extends Component {
  static {
    __name(this, "AdManager");
  }
  static INTERSTITIAL_COMPLETE_CALLBACK = "interstitialCompleted";
  _adWarningLeftBitmap = null;
  _adWarningRightBitmap = null;
  _billboardImageLoaders = new Map();
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
      new InterstitialMessageEvent((event) => {
        this.onInterstitial(event);
      }),
    );
    let property = this.getProperty("ads.domain");
    if (property !== "") {
      Security.loadPolicyFile(`http://${property}/crossdomain.xml`);
    }
    let adWarningLeftUrl = this.getProperty("billboard.adwarning.left.url");
    let adWarningRightUrl = this.getProperty("billboard.adwarning.right.url");
    let imageLibraryUrl = this.getProperty("image.library.url");
    if (adWarningLeftUrl !== "" && adWarningRightUrl !== "") {
      this.loadImageAsset("adWarningL", `${imageLibraryUrl}${adWarningLeftUrl}`, this.adWarningLeftReady.bind(this));
      this.loadImageAsset(
        "adWarningRight",
        `${imageLibraryUrl}${adWarningRightUrl}`,
        this.adWarningRightReady.bind(this),
      );
    }
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(AdManager.INTERSTITIAL_COMPLETE_CALLBACK, (...args) => {
        this.interstitialCompleteCallback(String(args[0] ?? ""));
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
  interstitialCompleteCallback(status) {
    this.events.dispatchEvent?.(new InterstitialEvent(InterstitialEvent.INTERSTITIAL_COMPLETE, status));
  }
  loadRoomAdImage(roomId, objectId, objectCategory, imageUrl, clickUrl) {
    if (imageUrl == null || imageUrl.length === 0) return;
    if (this.assets.hasAsset(imageUrl)) {
      let content = this.assets.getAssetByName(imageUrl)?.content;
      if (content instanceof BitmapData) {
        this.dispatchImageAsset(content.clone(), roomId, objectId, objectCategory, imageUrl, clickUrl);
      }
      return;
    }
    let requests = this._billboardImageLoaders.get(imageUrl);
    if (requests == null) {
      requests = [];
      this._billboardImageLoaders.set(imageUrl, requests);
    }
    if (
      requests.some(
        (request) =>
          request.roomId === roomId && request.objectId === objectId && request.objectCategory === objectCategory,
      )
    )
      return;
    requests.push(new AdImageRequest(roomId, imageUrl, clickUrl, objectId, objectCategory));
    let urlRequest = new URLRequest(imageUrl);
    let assetFromFile = this.assets.loadAssetFromFile(imageUrl, urlRequest, "image/png");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (event) => {
      this.onBillboardImageReady(event);
    });
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (event) => {
      this.onBillboardImageLoadError(event);
    });
  }
  loadImageAsset(assetName, url, callback) {
    let urlRequest = new URLRequest(url);
    this.assets
      .loadAssetFromFile(assetName, urlRequest, "image/png")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (event) => {
        callback(event);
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
    let bitmapData = this.extractBitmapData(target?.assetLoader.content ?? null);
    if (bitmapData != null) {
      this._adWarningLeftBitmap = this.emulateBackgroundTransparency(bitmapData);
    }
  }
  adWarningRightReady(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    let bitmapData = this.extractBitmapData(target?.assetLoader.content ?? null);
    if (bitmapData != null) {
      this._adWarningRightBitmap = this.emulateBackgroundTransparency(bitmapData);
    }
  }
  emulateBackgroundTransparency(bitmapData) {
    if (bitmapData == null) return null;
    let transparentBitmapData = new BitmapData(bitmapData.width, bitmapData.height, true, 0);
    for (let i = 0; i < transparentBitmapData.height; i++)
      for (let j = 0; j < transparentBitmapData.width; j++) {
        let pixel32 = bitmapData.getPixel32(j, i);
        if (pixel32 !== 4294967295) {
          transparentBitmapData.setPixel32(j, i, pixel32);
        }
      }
    return transparentBitmapData;
  }
  isValidAdImage(bitmap) {
    return bitmap != null && (bitmap.width > 1 || bitmap.height > 1);
  }
  onBillboardImageReady(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    if (target == null) return;
    let requests = this._billboardImageLoaders.get(target.assetName) ?? [];
    this._billboardImageLoaders.delete(target.assetName);
    if (requests.length === 0) return;
    let bitmapData = this.extractBitmapData(target.assetLoader.content);
    if (this.isValidAdImage(bitmapData))
      for (let request of requests)
        this.dispatchImageAsset(
          bitmapData.clone(),
          request.roomId,
          request.objectId,
          request.objectCategory,
          request.imageURL,
          request.clickURL,
        );
  }
  onBillboardImageLoadError(assetLoaderEvent) {
    let target = assetLoaderEvent.target;
    if (target == null) return;
    let requests = this._billboardImageLoaders.get(target.assetName) ?? [];
    this._billboardImageLoaders.delete(target.assetName);
    for (let request of requests)
      this.dispatchImageAsset(
        null,
        request.roomId,
        request.objectId,
        request.objectCategory,
        request.imageURL,
        request.clickURL,
      );
  }
  dispatchImageAsset(bitmapData, roomId, objectId, objectCategory, imageUrl, clickUrl) {
    this.events.dispatchEvent?.(
      new AdEvent(
        AdEvent.ROOM_AD_IMAGE_LOADED,
        roomId,
        bitmapData,
        imageUrl,
        clickUrl,
        this._adWarningLeftBitmap,
        this._adWarningRightBitmap,
        objectId,
        objectCategory,
      ),
    );
  }
  extractBitmapData(content) {
    return content instanceof BitmapData
      ? content
      : content instanceof Bitmap || this.hasBitmapDataProperty(content)
        ? content.bitmapData
        : this.hasContentProperty(content)
          ? this.extractBitmapData(content.content)
          : null;
  }
  hasBitmapDataProperty(value) {
    return typeof value == "object" && value != null && "bitmapData" in value;
  }
  hasContentProperty(value) {
    return typeof value == "object" && value != null && "content" in value;
  }
};
