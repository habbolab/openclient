var BadgeImageWidget = class BadgeImageWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("badge_image_xml")?.content,
    );
    this._bitmap_ = this._widgetRoot?.findChildByName("bitmap");
    this._region = this._widgetRoot?.findChildByName("region");
    this._region?.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
  }
  static {
    __name(this, "BadgeImageWidget");
  }
  static TYPE = "badge_image";
  static TYPE_KEY = `${BadgeImageWidget.TYPE}:type`;
  static BADGE_ID_KEY = `${BadgeImageWidget.TYPE}:badge_id`;
  static NO_GLOW_COLOR = -1;
  static GLOW_DURATION_MS = 1e3;
  static GLOW_TICK_INTERVAL_MS = 1e3 / 60;
  static PENDING_GLOW_MAX_WAIT_MS = 5e3;
  static GLOW_MAX_ALPHA = 0.7;
  static INNER_GLOW_MAX_ALPHA = 0.22;
  static COLOR_MATRIX_MIX_MAX = 0.48;
  static COLOR_MATRIX_OFFSET_MAX = 80;
  static TYPE_DEFAULT = new PropertyStruct(
    BadgeImageWidget.TYPE_KEY,
    BadgeImageTypeEnum.NORMAL,
    PropertyStruct.STRING,
    false,
    BadgeImageTypeEnum.ALL,
  );
  static BADGE_ID_DEFAULT = new PropertyStruct(BadgeImageWidget.BADGE_ID_KEY, "", PropertyStruct.STRING);
  _disposed = false;
  _refreshing = false;
  _widgetRoot = null;
  _bitmap_ = null;
  _region = null;
  _type = String(BadgeImageWidget.TYPE_DEFAULT.value);
  _badgeId = String(BadgeImageWidget.BADGE_ID_DEFAULT.value);
  _groupId = 0;
  _glowColor = BadgeImageWidget.NO_GLOW_COLOR;
  _groupDetailsChangedEvent = null;
  _groupBadgesEvent = null;
  _glowTimer = null;
  _isGlowing = false;
  _glowRestoreFilters = null;
  _pendingGlowTimer = null;
  _pendingGlowAssetUri = null;
  _pendingGlowColor = BadgeImageWidget.NO_GLOW_COLOR;
  _glowDurationMs = BadgeImageWidget.GLOW_DURATION_MS;
  dispose() {
    if (!this._disposed) {
      this.clearGlow();
      this.groupId = 0;
      this._region?.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
      this._region?.dispose();
      this._region = null;
      this._bitmap_ = null;
      this._glowRestoreFilters = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    if (this._disposed || this._bitmap_ == null) return [];
    let e = [
      BadgeImageWidget.TYPE_DEFAULT.withValue(this._type),
      BadgeImageWidget.BADGE_ID_DEFAULT.withValue(this._badgeId),
    ];
    for (let t of this._bitmap_.properties)
      if (t.key !== PropertyKeys.ASSET_URI) {
        e.push(t.withNameSpace(BadgeImageWidget.TYPE));
      }
    return e;
  }
  set properties(e) {
    this._refreshing = true;
    let t = [];
    for (let r of e) {
      switch (r.key) {
        case BadgeImageWidget.TYPE_KEY:
          this.type = String(r.value);
          break;
        case BadgeImageWidget.BADGE_ID_KEY:
          this.badgeId = String(r.value);
          break;
      }
      if (r.key !== `${BadgeImageWidget.TYPE}:${PropertyKeys.ASSET_URI}`) {
        t.push(r.withoutNameSpace());
      }
    }
    if (this._bitmap_ != null) {
      this._bitmap_.properties = t;
    }
    this._refreshing = false;
    this.refresh();
  }
  get type() {
    return this._type;
  }
  set type(type) {
    this._type = type;
    this.refresh();
  }
  get badgeId() {
    return this._badgeId;
  }
  set badgeId(badgeId) {
    if (this._badgeId !== badgeId) {
      this.clearGlow();
      this._glowColor = BadgeImageWidget.NO_GLOW_COLOR;
    }
    this._badgeId = badgeId;
    this.refresh();
  }
  get groupId() {
    return this._groupId;
  }
  set groupId(groupId) {
    this._groupId = groupId;
    let t = this._type === BadgeImageTypeEnum.GROUP && this._groupId > 0;
    let communication = this._windowManager?.communication ?? null;
    if (communication != null) {
      if (!t && this._groupBadgesEvent != null) {
        communication.removeHabboConnectionMessageEvent(this._groupDetailsChangedEvent);
        communication.removeHabboConnectionMessageEvent(this._groupBadgesEvent);
        this._groupDetailsChangedEvent = null;
        this._groupBadgesEvent = null;
      } else {
        if (t && this._groupBadgesEvent == null) {
          this._groupDetailsChangedEvent = new GroupDetailsChangedMessageEvent(this.onGroupDetailsChanged);
          this._groupBadgesEvent = new HabboGroupBadgesMessageEvent(this.onHabboGroupBadges);
          communication.addHabboConnectionMessageEvent(this._groupDetailsChangedEvent);
          communication.addHabboConnectionMessageEvent(this._groupBadgesEvent);
        }
      }
    }
  }
  get glowColor() {
    return this._glowColor;
  }
  set glowColor(glowColor) {
    this._glowColor = glowColor;
    if (this._glowColor < 0 && (this._isGlowing || this._pendingGlowAssetUri != null)) {
      this.clearGlow();
    }
  }
  get bitmapData() {
    return this._bitmap_?.bitmapData ?? null;
  }
  set bitmapData(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.bitmapData = e;
    }
  }
  get pivotPoint() {
    return this._bitmap_?.pivotPoint ?? PivotPoint.CENTER;
  }
  set pivotPoint(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.pivotPoint = e;
      this._bitmap_.invalidate();
    }
  }
  get stretchedX() {
    return this._bitmap_?.stretchedX ?? false;
  }
  set stretchedX(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.stretchedX = e;
      this._bitmap_.invalidate();
    }
  }
  get stretchedY() {
    return this._bitmap_?.stretchedY ?? false;
  }
  set stretchedY(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.stretchedY = e;
      this._bitmap_.invalidate();
    }
  }
  get zoomX() {
    return this._bitmap_?.zoomX ?? 1;
  }
  set zoomX(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.zoomX = e;
      this._bitmap_.invalidate();
    }
  }
  get zoomY() {
    return this._bitmap_?.zoomY ?? 1;
  }
  set zoomY(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.zoomY = e;
      this._bitmap_.invalidate();
    }
  }
  get greyscale() {
    return this._bitmap_?.greyscale ?? false;
  }
  set greyscale(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.greyscale = e;
      this._bitmap_.invalidate();
    }
  }
  get etchingColor() {
    return this._bitmap_?.etchingColor ?? 0;
  }
  set etchingColor(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.etchingColor = e;
      this._bitmap_.invalidate();
    }
  }
  get fitSizeToContents() {
    return this._bitmap_?.fitSizeToContents ?? false;
  }
  set fitSizeToContents(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.fitSizeToContents = e;
      this._bitmap_.invalidate();
    }
  }
  refresh() {
    if (this._refreshing || this._bitmap_ == null) return;
    let assetUri = this.assetUri;
    if (this._pendingGlowAssetUri != null && this._pendingGlowAssetUri !== assetUri) {
      this.cancelPendingGlow();
    }
    this._bitmap_.assetUri = assetUri;
    if (this._widgetWindow != null) {
      this._bitmap_.blend = this._widgetWindow.blend;
    }
    this._bitmap_.invalidate();
  }
  playGlow(e, glowDurationMs = 500, r = 1.04) {
    if (this._disposed || this._bitmap_ == null || this._widgetWindow == null) return;
    this._glowColor = e & 16777215;
    if (glowDurationMs <= 0) {
      glowDurationMs = BadgeImageWidget.GLOW_DURATION_MS;
    }
    this.clearGlow();
    let assetUri = this.assetUri;
    if (!(assetUri.length === 0 || this._windowManager?.resourceManager == null)) {
      this._pendingGlowAssetUri = assetUri;
      this._pendingGlowColor = this._glowColor;
      this._glowDurationMs = glowDurationMs;
      this._pendingGlowTimer = new Timer(BadgeImageWidget.PENDING_GLOW_MAX_WAIT_MS, 1);
      this._pendingGlowTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onPendingGlowTimeout);
      this._pendingGlowTimer.start();
      this._windowManager.resourceManager.retrieveAsset(this._pendingGlowAssetUri, this);
    }
  }
  clearGlow() {
    this.cancelPendingGlow();
    if (this._glowTimer != null) {
      this._glowTimer.stop();
      this._glowTimer.removeEventListener(TimerEvent.TIMER, this.onGlowTick);
      this._glowTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onGlowComplete);
      this._glowTimer = null;
    }
    if (this._isGlowing) {
      if (this._widgetWindow != null) {
        this._widgetWindow.filters = this._glowRestoreFilters != null ? this._glowRestoreFilters : [];
      }
      this.refresh();
      this._isGlowing = false;
    }
  }
  receiveAsset(soundAsset, t) {
    if (
      this._disposed ||
      this._pendingGlowAssetUri == null ||
      this._windowManager?.resourceManager == null ||
      !this._windowManager.resourceManager.isSameAsset(this._pendingGlowAssetUri, t) ||
      this._bitmap_ == null ||
      this._bitmap_.assetUri !== this._pendingGlowAssetUri ||
      this.bitmapData == null
    )
      return;
    let pendingGlowColor = this._pendingGlowColor;
    let glowDurationMs = this._glowDurationMs;
    this.cancelPendingGlow();
    this.startGlowAnimation(pendingGlowColor, glowDurationMs);
  }
  get etchingPoint() {
    return new FlashPoint(0, 1);
  }
  get wrapX() {
    return false;
  }
  set wrapX(e) {}
  get wrapY() {
    return false;
  }
  set wrapY(e) {}
  get flipX() {
    return this._bitmap_?.flipX ?? false;
  }
  set flipX(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.flipX = e;
      this._bitmap_.invalidate();
    }
  }
  get flipY() {
    return this._bitmap_?.flipY ?? false;
  }
  set flipY(e) {
    if (this._bitmap_ != null) {
      this._bitmap_.flipY = e;
      this._bitmap_.invalidate();
    }
  }
  get rotation() {
    return 0;
  }
  set rotation(e) {}
  onClick = __name(() => {
    if (this._groupId > 0) {
      this._windowManager?.communication?.connection?.send(
        new GetHabboGroupDetailsMessageComposer(this._groupId, true),
      );
    }
  }, "onClick");
  get assetUri() {
    if (this._badgeId == null || this._badgeId.length === 0) return "";
    switch (this._type) {
      case BadgeImageTypeEnum.NORMAL:
        return `\${image.library.url}album1584/${this._badgeId}.png`;
      case BadgeImageTypeEnum.GROUP:
        return BadgeImageWidget.replaceGifWithPng(
          this._windowManager?.getProperty("group.badge.url").replace("%imagerdata%", this._badgeId) ?? "",
        );
      case BadgeImageTypeEnum.PERK:
        return `\${image.library.url}perk/${this._badgeId}.png`;
      default:
        return "";
    }
  }
  static replaceGifWithPng(e) {
    return e.replace(/\.gif(?=([?#].*)?$)/i, ".png");
  }
  forceRefresh(e, badgeId) {
    if (e === this._groupId) {
      this._badgeId = badgeId;
      this._windowManager?.resourceManager?.removeAsset(this.assetUri);
      this.refresh();
    }
  }
  applyGlowStrength(e) {
    if (this._widgetWindow == null) return;
    e = BadgeImageWidget.clamp01(e);
    let t = this._glowRestoreFilters != null ? this._glowRestoreFilters.concat() : [];
    if (e > 0.001 && this._glowColor >= 0) {
      t.push(this.createOuterGlowFilter(this._glowColor, e));
      t.push(this.createInnerGlowFilter(this._glowColor, e));
      t.push(this.createColorTintFilter(this._glowColor, e));
    }
    this._widgetWindow.filters = t;
  }
  startGlowAnimation(e, t) {
    this._glowColor = e & 16777215;
    this._glowRestoreFilters = this._widgetWindow?.filters != null ? [...this._widgetWindow.filters] : [];
    this._isGlowing = true;
    this.applyGlowStrength(0);
    let r = Math.max(1, Math.trunc(t / BadgeImageWidget.GLOW_TICK_INTERVAL_MS));
    this._glowTimer = new Timer(BadgeImageWidget.GLOW_TICK_INTERVAL_MS, r);
    this._glowTimer.addEventListener(TimerEvent.TIMER, this.onGlowTick);
    this._glowTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onGlowComplete);
    this._glowTimer.start();
  }
  cancelPendingGlow() {
    if (this._pendingGlowTimer != null) {
      this._pendingGlowTimer.stop();
      this._pendingGlowTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onPendingGlowTimeout);
      this._pendingGlowTimer = null;
    }
    this._pendingGlowAssetUri = null;
    this._pendingGlowColor = BadgeImageWidget.NO_GLOW_COLOR;
    this._glowDurationMs = BadgeImageWidget.GLOW_DURATION_MS;
  }
  createOuterGlowFilter(e, t) {
    return new GlowFilter(e, BadgeImageWidget.GLOW_MAX_ALPHA * t, 4 + t * 4, 4 + t * 4, 1 + t * 1.2, 2, false, false);
  }
  createInnerGlowFilter(e, t) {
    return new GlowFilter(
      e,
      BadgeImageWidget.INNER_GLOW_MAX_ALPHA * t,
      2 + t * 2,
      2 + t * 2,
      0.8 + t * 0.6,
      1,
      true,
      false,
    );
  }
  createColorTintFilter(e, t) {
    let r = ((e >> 16) & 255) / 255;
    let a = ((e >> 8) & 255) / 255;
    let s = (e & 255) / 255;
    let o = BadgeImageWidget.COLOR_MATRIX_MIX_MAX * t;
    let d = o * 0.05;
    let c = BadgeImageWidget.COLOR_MATRIX_OFFSET_MAX * t;
    return new FlashColorMatrixFilter([
      1 - o + o * r,
      d * a,
      d * s,
      0,
      r * c,
      d * r,
      1 - o + o * a,
      d * s,
      0,
      a * c,
      d * r,
      d * a,
      1 - o + o * s,
      0,
      s * c,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
  static easeInOutCubic(e, t, r, a) {
    let s = e / a;
    let o = -(s * 1.75 - 0.7) * (s * 1.75 - 0.7) + 1;
    return t + r * o;
  }
  static clamp01(e) {
    return e < 0 ? 0 : e > 1 ? 1 : e;
  }
  onGlowTick = __name((e) => {
    if (this._glowTimer == null) return;
    let t = BadgeImageWidget.easeInOutCubic(this._glowTimer.currentCount, 0, 1, this._glowTimer.repeatCount);
    this.applyGlowStrength(t);
  }, "onGlowTick");
  onGlowComplete = __name((e) => {
    this.clearGlow();
  }, "onGlowComplete");
  onPendingGlowTimeout = __name((e) => {
    this.cancelPendingGlow();
  }, "onPendingGlowTimeout");
  onGroupDetailsChanged = __name((e) => {
    this.forceRefresh(e.groupId, this._badgeId);
  }, "onGroupDetailsChanged");
  onHabboGroupBadges = __name((e) => {
    if (e.badges.hasKey(this._groupId)) {
      this.forceRefresh(this._groupId, e.badges.getValue(this._groupId) ?? "");
    }
  }, "onHabboGroupBadges");
};
