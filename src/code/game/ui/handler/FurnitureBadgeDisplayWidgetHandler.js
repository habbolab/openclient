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
  set container(container) {
    if (this._container?.connection != null && this._badgeInfoEvent != null) {
      this._container.connection.removeMessageEvent(this._badgeInfoEvent);
    }
    this._container = container;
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
  processWidgetMessage(roomWidgetMessage) {
    if (this.disposed || roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_BADGE_DISPLAY_ENGRAVING:
        this.handleEngravingRequest(
          roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage ? roomWidgetMessage : null,
          true,
        );
        break;
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        this.clearPendingBadgeDisplayRequest();
        this.handleEngravingRequest(
          roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage ? roomWidgetMessage : null,
          false,
        );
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
  processEvent(event) {}
  update() {}
  handleEngravingRequest(roomWidgetFurniToWidgetMessage, t) {
    let stuffData = this.getStuffData(roomWidgetFurniToWidgetMessage);
    let localization = this._container?.localization;
    if (stuffData == null || localization == null) return;
    let value = stuffData.getValue(1);
    let badgeName = localization.getBadgeName(value);
    let d =
      `\r
` + localization.getBadgeDesc(value);
    let value2 = stuffData.getValue(2);
    let value3 = stuffData.getValue(3);
    let l = t ? "badge.display.engraving.text" : "resolution.engraving.text";
    let b = localization.getLocalizationWithParams(l, "%badgename%", "badgename", badgeName, "badgedesc", d);
    if (b == null) {
      b = badgeName;
    }
    if (!t) {
      this.dispatchTrophyDataUpdate(
        value2,
        value3,
        b,
        localization.getLocalization("widget.furni.trophy.title", "Trophy"),
        TrophyTheme.getHeaderColor(TrophyTheme.GOLD),
        TrophyTheme.GOLD,
        TrophyTheme.DEFAULT_BACKGROUND_TINT,
      );
      return;
    }
    this._pendingBadgeCode = value;
    this._pendingUserName = value2;
    this._pendingDate = value3;
    this._pendingMessage = b;
    this._pendingFrameTitle = localization.getLocalization("widget.furni.badge_display.title", "Badge Display");
    if (this._container?.connection != null) {
      this._container.connection.send(new GetBadgeInfoComposer(value));
      return;
    }
    this.dispatchTrophyDataUpdate(
      value2,
      value3,
      b,
      this._pendingFrameTitle,
      this.getBadgeDisplayHeaderColor(BadgeRarity.COMMON),
      this.getBadgeDisplayBackgroundTheme(BadgeRarity.COMMON),
      this.getBadgeDisplayBackgroundColor(BadgeRarity.COMMON),
    );
    this.clearPendingBadgeDisplayRequest();
  }
  getStuffData(roomWidgetFurniToWidgetMessage) {
    if (this._container == null || roomWidgetFurniToWidgetMessage == null) return null;
    let roomObject = this._container.roomEngine?.getRoomObject(
      roomWidgetFurniToWidgetMessage.roomId,
      roomWidgetFurniToWidgetMessage.id,
      roomWidgetFurniToWidgetMessage.category,
    );
    if (roomObject == null) return null;
    let model = roomObject.getModel();
    if (model == null) return null;
    let stringArrayStuffData = new StringArrayStuffData();
    stringArrayStuffData.initializeFromRoomObjectModel(model);
    return stringArrayStuffData;
  }
  onBadgeInfo = __name((e) => {
    if (this.disposed || this._pendingBadgeCode == null || e == null) return;
    let parser = e.getParser();
    if (!(parser == null || parser.badgeCode !== this._pendingBadgeCode)) {
      this.dispatchTrophyDataUpdate(
        this._pendingUserName ?? "",
        this._pendingDate ?? "",
        this.getBadgeDisplayMessage(this._pendingMessage ?? "", parser.badgeRarityId, parser.ownerCount),
        this._pendingFrameTitle ?? "",
        this.getBadgeDisplayHeaderColor(parser.badgeRarityId),
        this.getBadgeDisplayBackgroundTheme(parser.badgeRarityId),
        this.getBadgeDisplayBackgroundColor(parser.badgeRarityId),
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
    let labelLocalizationKey = BadgeRarity.getLabelLocalizationKey(e, this.isUncommonBadgeRarityEnabled());
    return (
      this._container?.localization?.getLocalization(labelLocalizationKey, labelLocalizationKey) ?? labelLocalizationKey
    );
  }
  dispatchTrophyDataUpdate(e, t, r, a, s, o, d) {
    let roomWidgetAchievementResolutionTrophyDataUpdateEvent = new RoomWidgetAchievementResolutionTrophyDataUpdateEvent(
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
    this._container?.events?.dispatchEvent?.(roomWidgetAchievementResolutionTrophyDataUpdateEvent);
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
