var FurnitureBadgeDisplayWidgetHandler = class FurnitureBadgeDisplayWidgetHandler {
  static {
    __name(this, "FurnitureBadgeDisplayWidgetHandler");
  }
  static TROPHY_VIEW_TYPE = 0;
  _previewerDisposed = false;
  _badgeInfoEvent;
  _container = null;
  _pendingBadgeCode = null;
  _pendingDate = null;
  _pendingFrameTitle = null;
  _pendingMessage = null;
  _pendingUserName = null;
  constructor() {
    this._badgeInfoEvent = new BadgeInfoEvent(this.onBadgeInfo);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_ACHIEVEMENT_RESOLUTION_ENGRAVING;
  }
  set container(e) {
    if (this._container?.connection != null && this._badgeInfoEvent != null) {
      this._container.connection.removeMessageEvent(this._badgeInfoEvent);
    }
    this._container = e;
    if (this._container?.connection != null && this._badgeInfoEvent != null) {
      this._container.connection.addMessageEvent(this._badgeInfoEvent);
    }
  }
  dispose() {
    if (this._container?.connection != null && this._badgeInfoEvent != null) {
      this._container.connection.removeMessageEvent(this._badgeInfoEvent);
    }
    this._previewerDisposed = true;
    this.clearPendingBadgeDisplayRequest();
    this._badgeInfoEvent = null;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING,
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_BADGE_DISPLAY_ENGRAVING,
    ];
  }
  processWidgetMessage(e) {
    if (this.disposed || e == null) return null;
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_BADGE_DISPLAY_ENGRAVING:
        this.handleEngravingRequest(e instanceof RoomWidgetFurniToWidgetMessage ? e : null, true);
        break;
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        this.clearPendingBadgeDisplayRequest();
        this.handleEngravingRequest(e instanceof RoomWidgetFurniToWidgetMessage ? e : null, false);
        break;
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_FAILED:
        this.clearPendingBadgeDisplayRequest();
        this._container?.windowManager?.simpleAlert(
          "${resolution.failed.title}",
          "${resolution.failed.subtitle}",
          "${resolution.failed.text}",
          null,
          null,
          null,
          "help_error_state",
        );
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
  handleEngravingRequest(e, t) {
    let r = this.getStuffData(e);
    let a = this._container?.localization;
    if (r == null || a == null) return;
    let s = r.getValue(1);
    let o = a.getBadgeName(s);
    let d =
      `\r
` + a.getBadgeDesc(s);
    let c = r.getValue(2);
    let f = r.getValue(3);
    let l = t ? "badge.display.engraving.text" : "resolution.engraving.text";
    let b = a.getLocalizationWithParams(l, "%badgename%", "badgename", o, "badgedesc", d);
    if (b == null) {
      b = o;
    }
    if (!t) {
      this.dispatchTrophyDataUpdate(
        c,
        f,
        b,
        a.getLocalization("widget.furni.trophy.title", "Trophy"),
        TrophyTheme.getHeaderColor(TrophyTheme.GOLD),
        TrophyTheme.GOLD,
        TrophyTheme.DEFAULT_BACKGROUND_TINT,
      );
      return;
    }
    this._pendingBadgeCode = s;
    this._pendingUserName = c;
    this._pendingDate = f;
    this._pendingMessage = b;
    this._pendingFrameTitle = a.getLocalization("widget.furni.badge_display.title", "Badge Display");
    if (this._container?.connection != null) {
      this._container.connection.send(new GetBadgeInfoComposer(s));
      return;
    }
    this.dispatchTrophyDataUpdate(
      c,
      f,
      b,
      this._pendingFrameTitle,
      this.getBadgeDisplayHeaderColor(BadgeRarity.COMMON),
      this.getBadgeDisplayBackgroundTheme(BadgeRarity.COMMON),
      this.getBadgeDisplayBackgroundColor(BadgeRarity.COMMON),
    );
    this.clearPendingBadgeDisplayRequest();
  }
  getStuffData(e) {
    if (this._container == null || e == null) return null;
    let t = this._container.roomEngine?.getRoomObject(e.roomId, e.id, e.category);
    if (t == null) return null;
    let r = t.getModel();
    if (r == null) return null;
    let a = new StringArrayStuffData();
    a.initializeFromRoomObjectModel(r);
    return a;
  }
  onBadgeInfo = __name((e) => {
    if (this.disposed || this._pendingBadgeCode == null || e == null) return;
    let t = e.getParser();
    if (!(t == null || t.badgeCode !== this._pendingBadgeCode)) {
      this.dispatchTrophyDataUpdate(
        this._pendingUserName ?? "",
        this._pendingDate ?? "",
        this.getBadgeDisplayMessage(this._pendingMessage ?? "", t.badgeRarityId, t.ownerCount),
        this._pendingFrameTitle ?? "",
        this.getBadgeDisplayHeaderColor(t.badgeRarityId),
        this.getBadgeDisplayBackgroundTheme(t.badgeRarityId),
        this.getBadgeDisplayBackgroundColor(t.badgeRarityId),
      );
      this.clearPendingBadgeDisplayRequest();
    }
  }, "onBadgeInfo");
  getBadgeDisplayMessage(e, t, r) {
    let a = [];
    if (e !== "") {
      a.push(
        e +
          `


`,
      );
    }
    a.push(this.getBadgeRarityLine(t));
    if (BadgeLeaderboardUtil.shouldShowOwnerCount(r)) {
      a.push(" - " + this.getBadgeOwnerCountLine(r));
    }
    return a.join("");
  }
  getBadgeRarityLine(e) {
    return (
      this._container?.localization?.getLocalizationWithParams(
        "badge.rarity.badge",
        "%rarity% badge",
        "rarity",
        this.getBadgeRarityText(e),
      ) ?? ""
    );
  }
  getBadgeOwnerCountLine(e) {
    return (
      this._container?.localization?.getLocalizationWithParams(
        "badge.owner_count",
        "Owned by %count% users",
        "count",
        BadgeLeaderboardUtil.formatOwnerCount(e),
      ) ?? ""
    );
  }
  getBadgeRarityText(e) {
    let t = BadgeRarity.getLabelLocalizationKey(e, this.isUncommonBadgeRarityEnabled());
    return this._container?.localization?.getLocalization(t, t) ?? t;
  }
  dispatchTrophyDataUpdate(e, t, r, a, s, o, d) {
    let c = new RoomWidgetAchievementResolutionTrophyDataUpdateEvent(
      RoomWidgetAchievementResolutionTrophyDataUpdateEvent.UPDATE_TROPHY_DATA,
      o + 1,
      e,
      t,
      r,
      FurnitureBadgeDisplayWidgetHandler.TROPHY_VIEW_TYPE,
      a,
      s,
      o,
      d,
    );
    this._container?.events?.dispatchEvent?.(c);
  }
  clearPendingBadgeDisplayRequest() {
    this._pendingBadgeCode = null;
    this._pendingUserName = null;
    this._pendingDate = null;
    this._pendingMessage = null;
    this._pendingFrameTitle = null;
  }
  getBadgeDisplayBackgroundTheme(e) {
    return e === BadgeRarity.UNIQUE ? TrophyTheme.GOLD : TrophyTheme.SILVER;
  }
  getBadgeDisplayBackgroundColor(e) {
    return !BadgeRarity.isStandaloneTier(e, this.isUncommonBadgeRarityEnabled()) || e === BadgeRarity.UNIQUE
      ? TrophyTheme.DEFAULT_BACKGROUND_TINT
      : this.getBadgeDisplayTintColor(e);
  }
  getBadgeDisplayHeaderColor(e) {
    return BadgeRarity.isStandaloneTier(e, this.isUncommonBadgeRarityEnabled())
      ? e === BadgeRarity.UNIQUE
        ? TrophyTheme.getHeaderColor(TrophyTheme.GOLD)
        : this.multiplyColor(TrophyTheme.getHeaderColor(TrophyTheme.SILVER), this.getBadgeDisplayTintColor(e))
      : TrophyTheme.getHeaderColor(TrophyTheme.SILVER);
  }
  getBadgeDisplayTintColor(e) {
    return this.lightenColor(
      BadgeRarity.getDisplayColor(e, this.isUncommonBadgeRarityEnabled()),
      this.getBackgroundLighteningFactor(e),
    );
  }
  getBackgroundLighteningFactor(e) {
    switch (e) {
      case BadgeRarity.UNCOMMON:
        return 0.25;
      case BadgeRarity.RARE:
        return 0.3;
      case BadgeRarity.VERY_RARE:
        return 0.35;
      case BadgeRarity.MYTHICAL:
        return 0.4;
      case BadgeRarity.LEGENDARY:
        return 0.45;
      default:
        return 0;
    }
  }
  isUncommonBadgeRarityEnabled() {
    return this._container?.config?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  lightenColor(e, t) {
    let r = (e >> 16) & 255;
    let a = (e >> 8) & 255;
    let s = e & 255;
    r = r + Math.trunc((255 - r) * t);
    a = a + Math.trunc((255 - a) * t);
    s = s + Math.trunc((255 - s) * t);
    return (4278190080 | (r << 16) | (a << 8) | s) >>> 0;
  }
  multiplyColor(e, t) {
    let r = Math.trunc((((e >> 16) & 255) * ((t >> 16) & 255)) / 255);
    let a = Math.trunc((((e >> 8) & 255) * ((t >> 8) & 255)) / 255);
    let s = Math.trunc(((e & 255) * (t & 255)) / 255);
    return (4278190080 | (r << 16) | (a << 8) | s) >>> 0;
  }
};
