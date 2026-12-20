var BadgeImageManager = class BadgeImageManager {
  constructor(assets, events, configuration) {
    this._assets = assets;
    this._events = events;
    this._configuration = configuration;
    if (this._assets == null) {
      this._assets = new AssetLibrary("badge_images");
    }
  }
  static {
    __name(this, "BadgeImageManager");
  }
  static ASSET_NAME_PREFIX = "badge_";
  static SMALL_BADGE_SUFFIX = "_32";
  static TYPE_GROUP = "group_badge";
  static TYPE_NORMAL = "normal_badge";
  _requestedGroupBadges = new Map();
  dispose() {
    this._assets = null;
  }
  getBadgeImage(badgeCode, badgeType = BadgeImageManager.TYPE_NORMAL, usePlaceholder = true, isSmall = false) {
    let badgeImage = this.getBadgeImageInternal(badgeCode, badgeType, isSmall);
    if (badgeImage == null && usePlaceholder) {
      badgeImage = this.getPlaceholder();
    }
    return badgeImage;
  }
  getSmallBadgeImage(badgeCode, badgeType = BadgeImageManager.TYPE_NORMAL) {
    if (
      this.getBadgeImageInternal(badgeCode, badgeType, true) == null &&
      this.getBadgeImageInternal(badgeCode) != null
    ) {
      this.createSmallBadgeBitmap(`${BadgeImageManager.ASSET_NAME_PREFIX}${badgeCode}`, badgeCode);
    }
    return this.getBadgeImage(badgeCode, badgeType, false, true);
  }
  getBadgeImageWithInfo(badgeCode) {
    let badgeImageInternal = this.getBadgeImageInternal(badgeCode);
    return badgeImageInternal != null
      ? new BadgeInfo(badgeImageInternal, false)
      : new BadgeInfo(this.getPlaceholder(), true);
  }
  getBadgeImageAssetName(badgeCode, badgeType = BadgeImageManager.TYPE_NORMAL, isSmall = false) {
    let assetName = `${BadgeImageManager.ASSET_NAME_PREFIX}${badgeCode}${isSmall ? BadgeImageManager.SMALL_BADGE_SUFFIX : ""}`;
    return this._assets?.hasAsset(assetName)
      ? assetName
      : (this.getBadgeImageInternal(badgeCode, badgeType, isSmall), null);
  }
  getSmallScaleBadgeAssetName(badgeCode, badgeType = BadgeImageManager.TYPE_NORMAL) {
    let badgeImageAssetName = this.getBadgeImageAssetName(badgeCode, badgeType, true);
    return (
      badgeImageAssetName ??
      (this.createSmallBadgeBitmap(`${BadgeImageManager.ASSET_NAME_PREFIX}${badgeCode}`, badgeCode),
      this.getBadgeImageAssetName(badgeCode, badgeType, true))
    );
  }
  getBadgeImageInternal(badgeCode, badgeType = BadgeImageManager.TYPE_NORMAL, isSmall = false) {
    let assetName = `${BadgeImageManager.ASSET_NAME_PREFIX}${badgeCode}${isSmall ? BadgeImageManager.SMALL_BADGE_SUFFIX : ""}`;
    if (this._assets?.hasAsset(assetName)) return this._assets.getAssetByName(assetName)?.content?.clone() ?? null;
    if (isSmall) return null;
    let imageUrl = "";
    switch (badgeType) {
      case BadgeImageManager.TYPE_NORMAL:
        imageUrl = `${this._configuration.getProperty("image.library.url")}album1584/${badgeCode}.png`;
        break;
      case BadgeImageManager.TYPE_GROUP:
        if (this._requestedGroupBadges.has(assetName)) return null;
        imageUrl = this._configuration.getProperty("group.badge.url").replace("%imagerdata%", badgeCode);
        if (imageUrl.endsWith(".gif")) {
          imageUrl = `${imageUrl.slice(0, -3)}png`;
        }
        this._requestedGroupBadges.set(assetName, true);
        break;
      default:
        return null;
    }
    (this._assets?.loadAssetFromFile(assetName, new URLRequest(imageUrl), "image/png") ?? null)?.addEventListener(
      AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE,
      this.onBadgeImageReady,
    );
    return null;
  }
  getPlaceholder() {
    let content = this._assets?.getAssetByName("loading_icon")?.content;
    return content instanceof BitmapData
      ? content.clone()
      : content instanceof BitmapDataAsset && content.content instanceof BitmapData
        ? content.content.clone()
        : new BitmapData(1, 1, true, 0);
  }
  onBadgeImageReady = __name((event) => {
    let target = event.target;
    let assetName = target?.assetName ?? "";
    let bitmapData = target?.assetLoader?.content?.bitmapData ?? null;
    if (target == null || bitmapData == null || assetName.length === 0) return;
    let badgeCode = assetName.replace(BadgeImageManager.ASSET_NAME_PREFIX, "");
    this._events?.dispatchEvent?.(new BadgeImageReadyEvent(badgeCode, bitmapData.clone()));
  }, "onBadgeImageReady");
  createSmallBadgeBitmap(assetName, badgeCode) {
    let smallBitmapData = this.renderSmallScaleBadgeBitmap(assetName);
    if (smallBitmapData == null || this._assets == null) return;
    let bitmapDataAsset = new BitmapDataAsset(this._assets.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assets.setAsset(
      `${BadgeImageManager.ASSET_NAME_PREFIX}${badgeCode}${BadgeImageManager.SMALL_BADGE_SUFFIX}`,
      bitmapDataAsset,
    );
    bitmapDataAsset.setUnknownContent(smallBitmapData);
  }
  renderSmallScaleBadgeBitmap(assetName) {
    let content = this._assets?.getAssetByName(assetName)?.content;
    if (content == null) return null;
    let bitmapData = new BitmapData(content.width / 2, content.height / 2, true, 0);
    bitmapData.draw(content, new FlashMatrix(0.5, 0, 0, 0.5), null, null, null, true);
    return bitmapData;
  }
};
