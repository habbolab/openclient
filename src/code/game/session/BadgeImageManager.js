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
  getBadgeImage(e, t = BadgeImageManager.TYPE_NORMAL, r = true, a = false) {
    let s = this.getBadgeImageInternal(e, t, a);
    if (s == null && r) {
      s = this.getPlaceholder();
    }
    return s;
  }
  getSmallBadgeImage(e, t = BadgeImageManager.TYPE_NORMAL) {
    if (this.getBadgeImageInternal(e, t, true) == null && this.getBadgeImageInternal(e) != null) {
      this.createSmallBadgeBitmap(`${BadgeImageManager.ASSET_NAME_PREFIX}${e}`, e);
    }
    return this.getBadgeImage(e, t, false, true);
  }
  getBadgeImageWithInfo(e) {
    let badgeImageInternal = this.getBadgeImageInternal(e);
    return badgeImageInternal != null
      ? new BadgeInfo(badgeImageInternal, false)
      : new BadgeInfo(this.getPlaceholder(), true);
  }
  getBadgeImageAssetName(e, t = BadgeImageManager.TYPE_NORMAL, r = false) {
    let a = `${BadgeImageManager.ASSET_NAME_PREFIX}${e}${r ? BadgeImageManager.SMALL_BADGE_SUFFIX : ""}`;
    return this._assets?.hasAsset(a) ? a : (this.getBadgeImageInternal(e, t, r), null);
  }
  getSmallScaleBadgeAssetName(e, t = BadgeImageManager.TYPE_NORMAL) {
    let badgeImageAssetName = this.getBadgeImageAssetName(e, t, true);
    return (
      badgeImageAssetName ??
      (this.createSmallBadgeBitmap(`${BadgeImageManager.ASSET_NAME_PREFIX}${e}`, e),
      this.getBadgeImageAssetName(e, t, true))
    );
  }
  getBadgeImageInternal(e, t = BadgeImageManager.TYPE_NORMAL, r = false) {
    let a = `${BadgeImageManager.ASSET_NAME_PREFIX}${e}${r ? BadgeImageManager.SMALL_BADGE_SUFFIX : ""}`;
    if (this._assets?.hasAsset(a)) return this._assets.getAssetByName(a)?.content?.clone() ?? null;
    if (r) return null;
    let s = "";
    switch (t) {
      case BadgeImageManager.TYPE_NORMAL:
        s = `${this._configuration.getProperty("image.library.url")}album1584/${e}.png`;
        break;
      case BadgeImageManager.TYPE_GROUP:
        if (this._requestedGroupBadges.has(a)) return null;
        s = this._configuration.getProperty("group.badge.url").replace("%imagerdata%", e);
        if (s.endsWith(".gif")) {
          s = `${s.slice(0, -3)}png`;
        }
        this._requestedGroupBadges.set(a, true);
        break;
      default:
        return null;
    }
    (this._assets?.loadAssetFromFile(a, new URLRequest(s), "image/png") ?? null)?.addEventListener(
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
  onBadgeImageReady = __name((e) => {
    let target = e.target;
    let assetName = target?.assetName ?? "";
    let bitmapData = target?.assetLoader?.content?.bitmapData ?? null;
    if (target == null || bitmapData == null || assetName.length === 0) return;
    let o = assetName.replace(BadgeImageManager.ASSET_NAME_PREFIX, "");
    this._events?.dispatchEvent?.(new BadgeImageReadyEvent(o, bitmapData.clone()));
  }, "onBadgeImageReady");
  createSmallBadgeBitmap(e, t) {
    let r = this.renderSmallScaleBadgeBitmap(e);
    if (r == null || this._assets == null) return;
    let bitmapDataAsset = new BitmapDataAsset(this._assets.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assets.setAsset(
      `${BadgeImageManager.ASSET_NAME_PREFIX}${t}${BadgeImageManager.SMALL_BADGE_SUFFIX}`,
      bitmapDataAsset,
    );
    bitmapDataAsset.setUnknownContent(r);
  }
  renderSmallScaleBadgeBitmap(e) {
    let content = this._assets?.getAssetByName(e)?.content;
    if (content == null) return null;
    let bitmapData = new BitmapData(content.width / 2, content.height / 2, true, 0);
    bitmapData.draw(content, new FlashMatrix(0.5, 0, 0, 0.5), null, null, null, true);
    return bitmapData;
  }
};
