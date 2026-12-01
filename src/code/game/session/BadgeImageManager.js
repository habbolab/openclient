var BadgeImageManager = class BadgeImageManager {
  constructor(e, t, r) {
    this._assets = e;
    this._events = t;
    this._configuration = r;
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
    let t = this.getBadgeImageInternal(e);
    return t != null ? new BadgeInfo(t, false) : new BadgeInfo(this.getPlaceholder(), true);
  }
  getBadgeImageAssetName(e, t = BadgeImageManager.TYPE_NORMAL, r = false) {
    let a = `${BadgeImageManager.ASSET_NAME_PREFIX}${e}${r ? BadgeImageManager.SMALL_BADGE_SUFFIX : ""}`;
    return this._assets?.hasAsset(a) ? a : (this.getBadgeImageInternal(e, t, r), null);
  }
  getSmallScaleBadgeAssetName(e, t = BadgeImageManager.TYPE_NORMAL) {
    let r = this.getBadgeImageAssetName(e, t, true);
    return (
      r ??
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
    let e = this._assets?.getAssetByName("loading_icon")?.content;
    return e instanceof BitmapData
      ? e.clone()
      : e instanceof BitmapDataAsset && e.content instanceof BitmapData
        ? e.content.clone()
        : new BitmapData(1, 1, true, 0);
  }
  onBadgeImageReady = __name((e) => {
    let t = e.target;
    let r = t?.assetName ?? "";
    let s = t?.assetLoader?.content?.bitmapData ?? null;
    if (t == null || s == null || r.length === 0) return;
    let o = r.replace(BadgeImageManager.ASSET_NAME_PREFIX, "");
    this._events?.dispatchEvent?.(new BadgeImageReadyEvent(o, s.clone()));
  }, "onBadgeImageReady");
  createSmallBadgeBitmap(e, t) {
    let r = this.renderSmallScaleBadgeBitmap(e);
    if (r == null || this._assets == null) return;
    let a = new BitmapDataAsset(this._assets.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assets.setAsset(`${BadgeImageManager.ASSET_NAME_PREFIX}${t}${BadgeImageManager.SMALL_BADGE_SUFFIX}`, a);
    a.setUnknownContent(r);
  }
  renderSmallScaleBadgeBitmap(e) {
    let r = this._assets?.getAssetByName(e)?.content;
    if (r == null) return null;
    let a = new BitmapData(r.width / 2, r.height / 2, true, 0);
    a.draw(r, new FlashMatrix(0.5, 0, 0, 0.5), null, null, null, true);
    return a;
  }
};
