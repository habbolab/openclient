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
    let properties = [
      BadgeImageWidget.TYPE_DEFAULT.withValue(this._type),
      BadgeImageWidget.BADGE_ID_DEFAULT.withValue(this._badgeId),
    ];
    for (let property of this._bitmap_.properties)
      if (property.key !== PropertyKeys.ASSET_URI) {
        properties.push(property.withNameSpace(BadgeImageWidget.TYPE));
      }
    return properties;
  }
  set properties(properties) {
    this._refreshing = true;
    let bitmapProperties = [];
    for (let property of properties) {
      switch (property.key) {
        case BadgeImageWidget.TYPE_KEY:
          this.type = String(property.value);
          break;
        case BadgeImageWidget.BADGE_ID_KEY:
          this.badgeId = String(property.value);
          break;
      }
      if (property.key !== `${BadgeImageWidget.TYPE}:${PropertyKeys.ASSET_URI}`) {
        bitmapProperties.push(property.withoutNameSpace());
      }
    }
    if (this._bitmap_ != null) {
      this._bitmap_.properties = bitmapProperties;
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
    let isGroupBadge = this._type === BadgeImageTypeEnum.GROUP && this._groupId > 0;
    let communication = this._windowManager?.communication ?? null;
    if (communication != null) {
      if (!isGroupBadge && this._groupBadgesEvent != null) {
        communication.removeHabboConnectionMessageEvent(this._groupDetailsChangedEvent);
        communication.removeHabboConnectionMessageEvent(this._groupBadgesEvent);
        this._groupDetailsChangedEvent = null;
        this._groupBadgesEvent = null;
      } else {
        if (isGroupBadge && this._groupBadgesEvent == null) {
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
  set bitmapData(bitmapData) {
    if (this._bitmap_ != null) {
      this._bitmap_.bitmapData = bitmapData;
    }
  }
  get pivotPoint() {
    return this._bitmap_?.pivotPoint ?? PivotPoint.CENTER;
  }
  set pivotPoint(pivotPoint) {
    if (this._bitmap_ != null) {
      this._bitmap_.pivotPoint = pivotPoint;
      this._bitmap_.invalidate();
    }
  }
  get stretchedX() {
    return this._bitmap_?.stretchedX ?? false;
  }
  set stretchedX(stretchedX) {
    if (this._bitmap_ != null) {
      this._bitmap_.stretchedX = stretchedX;
      this._bitmap_.invalidate();
    }
  }
  get stretchedY() {
    return this._bitmap_?.stretchedY ?? false;
  }
  set stretchedY(stretchedY) {
    if (this._bitmap_ != null) {
      this._bitmap_.stretchedY = stretchedY;
      this._bitmap_.invalidate();
    }
  }
  get zoomX() {
    return this._bitmap_?.zoomX ?? 1;
  }
  set zoomX(zoomX) {
    if (this._bitmap_ != null) {
      this._bitmap_.zoomX = zoomX;
      this._bitmap_.invalidate();
    }
  }
  get zoomY() {
    return this._bitmap_?.zoomY ?? 1;
  }
  set zoomY(zoomY) {
    if (this._bitmap_ != null) {
      this._bitmap_.zoomY = zoomY;
      this._bitmap_.invalidate();
    }
  }
  get greyscale() {
    return this._bitmap_?.greyscale ?? false;
  }
  set greyscale(greyscale) {
    if (this._bitmap_ != null) {
      this._bitmap_.greyscale = greyscale;
      this._bitmap_.invalidate();
    }
  }
  get etchingColor() {
    return this._bitmap_?.etchingColor ?? 0;
  }
  set etchingColor(etchingColor) {
    if (this._bitmap_ != null) {
      this._bitmap_.etchingColor = etchingColor;
      this._bitmap_.invalidate();
    }
  }
  get fitSizeToContents() {
    return this._bitmap_?.fitSizeToContents ?? false;
  }
  set fitSizeToContents(fitSizeToContents) {
    if (this._bitmap_ != null) {
      this._bitmap_.fitSizeToContents = fitSizeToContents;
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
  playGlow(color, glowDurationMs = 500, glowScale = 1.04) {
    if (this._disposed || this._bitmap_ == null || this._widgetWindow == null) return;
    this._glowColor = color & 16777215;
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
  receiveAsset(soundAsset, assetUri) {
    if (
      this._disposed ||
      this._pendingGlowAssetUri == null ||
      this._windowManager?.resourceManager == null ||
      !this._windowManager.resourceManager.isSameAsset(this._pendingGlowAssetUri, assetUri) ||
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
  set wrapX(wrapX) {}
  get wrapY() {
    return false;
  }
  set wrapY(wrapY) {}
  get flipX() {
    return this._bitmap_?.flipX ?? false;
  }
  set flipX(flipX) {
    if (this._bitmap_ != null) {
      this._bitmap_.flipX = flipX;
      this._bitmap_.invalidate();
    }
  }
  get flipY() {
    return this._bitmap_?.flipY ?? false;
  }
  set flipY(flipY) {
    if (this._bitmap_ != null) {
      this._bitmap_.flipY = flipY;
      this._bitmap_.invalidate();
    }
  }
  get rotation() {
    return 0;
  }
  set rotation(rotation) {}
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
  static replaceGifWithPng(url) {
    return url.replace(/\.gif(?=([?#].*)?$)/i, ".png");
  }
  forceRefresh(groupId, badgeId) {
    if (groupId === this._groupId) {
      this._badgeId = badgeId;
      this._windowManager?.resourceManager?.removeAsset(this.assetUri);
      this.refresh();
    }
  }
  applyGlowStrength(strength) {
    if (this._widgetWindow == null) return;
    strength = BadgeImageWidget.clamp01(strength);
    let filters = this._glowRestoreFilters != null ? this._glowRestoreFilters.concat() : [];
    if (strength > 0.001 && this._glowColor >= 0) {
      filters.push(this.createOuterGlowFilter(this._glowColor, strength));
      filters.push(this.createInnerGlowFilter(this._glowColor, strength));
      filters.push(this.createColorTintFilter(this._glowColor, strength));
    }
    this._widgetWindow.filters = filters;
  }
  startGlowAnimation(color, durationMs) {
    this._glowColor = color & 16777215;
    this._glowRestoreFilters = this._widgetWindow?.filters != null ? [...this._widgetWindow.filters] : [];
    this._isGlowing = true;
    this.applyGlowStrength(0);
    let tickCount = Math.max(1, Math.trunc(durationMs / BadgeImageWidget.GLOW_TICK_INTERVAL_MS));
    this._glowTimer = new Timer(BadgeImageWidget.GLOW_TICK_INTERVAL_MS, tickCount);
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
  createOuterGlowFilter(color, strength) {
    return new GlowFilter(
      color,
      BadgeImageWidget.GLOW_MAX_ALPHA * strength,
      4 + strength * 4,
      4 + strength * 4,
      1 + strength * 1.2,
      2,
      false,
      false,
    );
  }
  createInnerGlowFilter(color, strength) {
    return new GlowFilter(
      color,
      BadgeImageWidget.INNER_GLOW_MAX_ALPHA * strength,
      2 + strength * 2,
      2 + strength * 2,
      0.8 + strength * 0.6,
      1,
      true,
      false,
    );
  }
  createColorTintFilter(color, strength) {
    let red = ((color >> 16) & 255) / 255;
    let green = ((color >> 8) & 255) / 255;
    let blue = (color & 255) / 255;
    let mix = BadgeImageWidget.COLOR_MATRIX_MIX_MAX * strength;
    let crossMix = mix * 0.05;
    let offset = BadgeImageWidget.COLOR_MATRIX_OFFSET_MAX * strength;
    return new FlashColorMatrixFilter([
      1 - mix + mix * red,
      crossMix * green,
      crossMix * blue,
      0,
      red * offset,
      crossMix * red,
      1 - mix + mix * green,
      crossMix * blue,
      0,
      green * offset,
      crossMix * red,
      crossMix * green,
      1 - mix + mix * blue,
      0,
      blue * offset,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
  static easeInOutCubic(time, start, change, duration) {
    let progress = time / duration;
    let eased = -(progress * 1.75 - 0.7) * (progress * 1.75 - 0.7) + 1;
    return start + change * eased;
  }
  static clamp01(value) {
    return value < 0 ? 0 : value > 1 ? 1 : value;
  }
  onGlowTick = __name((event) => {
    if (this._glowTimer == null) return;
    let strength = BadgeImageWidget.easeInOutCubic(this._glowTimer.currentCount, 0, 1, this._glowTimer.repeatCount);
    this.applyGlowStrength(strength);
  }, "onGlowTick");
  onGlowComplete = __name((event) => {
    this.clearGlow();
  }, "onGlowComplete");
  onPendingGlowTimeout = __name((event) => {
    this.cancelPendingGlow();
  }, "onPendingGlowTimeout");
  onGroupDetailsChanged = __name((event) => {
    this.forceRefresh(event.groupId, this._badgeId);
  }, "onGroupDetailsChanged");
  onHabboGroupBadges = __name((event) => {
    if (event.badges.hasKey(this._groupId)) {
      this.forceRefresh(this._groupId, event.badges.getValue(this._groupId) ?? "");
    }
  }, "onHabboGroupBadges");
};
