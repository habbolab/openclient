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
  handleEngravingRequest(roomWidgetFurniToWidgetMessage, isBadgeDisplay) {
    let stuffData = this.getStuffData(roomWidgetFurniToWidgetMessage);
    let localization = this._container?.localization;
    if (stuffData == null || localization == null) return;
    let value = stuffData.getValue(1);
    let badgeName = localization.getBadgeName(value);
    let badgeDescription =
      `\r
` + localization.getBadgeDesc(value);
    let userName = stuffData.getValue(2);
    let date = stuffData.getValue(3);
    let localizationKey = isBadgeDisplay ? "badge.display.engraving.text" : "resolution.engraving.text";
    let message = localization.getLocalizationWithParams(
      localizationKey,
      "%badgename%",
      "badgename",
      badgeName,
      "badgedesc",
      badgeDescription,
    );
    if (message == null) {
      message = badgeName;
    }
    if (!isBadgeDisplay) {
      this.dispatchTrophyDataUpdate(
        userName,
        date,
        message,
        localization.getLocalization("widget.furni.trophy.title", "Trophy"),
        TrophyTheme.getHeaderColor(TrophyTheme.GOLD),
        TrophyTheme.GOLD,
        TrophyTheme.DEFAULT_BACKGROUND_TINT,
      );
      return;
    }
    this._pendingBadgeCode = value;
    this._pendingUserName = userName;
    this._pendingDate = date;
    this._pendingMessage = message;
    this._pendingFrameTitle = localization.getLocalization("widget.furni.badge_display.title", "Badge Display");
    if (this._container?.connection != null) {
      this._container.connection.send(new GetBadgeInfoComposer(value));
      return;
    }
    this.dispatchTrophyDataUpdate(
      userName,
      date,
      message,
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
  onBadgeInfo = __name((event) => {
    if (this.disposed || this._pendingBadgeCode == null || event == null) return;
    let parser = event.getParser();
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
  getBadgeDisplayMessage(message, rarityId, ownerCount) {
    let parts = [];
    if (message !== "") {
      parts.push(
        message +
          `


`,
      );
    }
    parts.push(this.getBadgeRarityLine(rarityId));
    if (BadgeLeaderboardUtil.shouldShowOwnerCount(ownerCount)) {
      parts.push(" - " + this.getBadgeOwnerCountLine(ownerCount));
    }
    return parts.join("");
  }
  getBadgeRarityLine(rarityId) {
    return (
      this._container?.localization?.getLocalizationWithParams(
        "badge.rarity.badge",
        "%rarity% badge",
        "rarity",
        this.getBadgeRarityText(rarityId),
      ) ?? ""
    );
  }
  getBadgeOwnerCountLine(ownerCount) {
    return (
      this._container?.localization?.getLocalizationWithParams(
        "badge.owner_count",
        "Owned by %count% users",
        "count",
        BadgeLeaderboardUtil.formatOwnerCount(ownerCount),
      ) ?? ""
    );
  }
  getBadgeRarityText(rarityId) {
    let labelLocalizationKey = BadgeRarity.getLabelLocalizationKey(rarityId, this.isUncommonBadgeRarityEnabled());
    return (
      this._container?.localization?.getLocalization(labelLocalizationKey, labelLocalizationKey) ?? labelLocalizationKey
    );
  }
  dispatchTrophyDataUpdate(userName, date, message, frameTitle, headerColor, backgroundTheme, backgroundColor) {
    let roomWidgetAchievementResolutionTrophyDataUpdateEvent = new RoomWidgetAchievementResolutionTrophyDataUpdateEvent(
      RoomWidgetAchievementResolutionTrophyDataUpdateEvent.UPDATE_TROPHY_DATA,
      backgroundTheme + 1,
      userName,
      date,
      message,
      FurnitureBadgeDisplayWidgetHandler.TROPHY_VIEW_TYPE,
      frameTitle,
      headerColor,
      backgroundTheme,
      backgroundColor,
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
  getBadgeDisplayBackgroundTheme(rarityId) {
    return rarityId === BadgeRarity.UNIQUE ? TrophyTheme.GOLD : TrophyTheme.SILVER;
  }
  getBadgeDisplayBackgroundColor(rarityId) {
    return !BadgeRarity.isStandaloneTier(rarityId, this.isUncommonBadgeRarityEnabled()) ||
      rarityId === BadgeRarity.UNIQUE
      ? TrophyTheme.DEFAULT_BACKGROUND_TINT
      : this.getBadgeDisplayTintColor(rarityId);
  }
  getBadgeDisplayHeaderColor(rarityId) {
    return BadgeRarity.isStandaloneTier(rarityId, this.isUncommonBadgeRarityEnabled())
      ? rarityId === BadgeRarity.UNIQUE
        ? TrophyTheme.getHeaderColor(TrophyTheme.GOLD)
        : this.multiplyColor(TrophyTheme.getHeaderColor(TrophyTheme.SILVER), this.getBadgeDisplayTintColor(rarityId))
      : TrophyTheme.getHeaderColor(TrophyTheme.SILVER);
  }
  getBadgeDisplayTintColor(rarityId) {
    return this.lightenColor(
      BadgeRarity.getDisplayColor(rarityId, this.isUncommonBadgeRarityEnabled()),
      this.getBackgroundLighteningFactor(rarityId),
    );
  }
  getBackgroundLighteningFactor(rarityId) {
    switch (rarityId) {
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
  lightenColor(color, factor) {
    let red = (color >> 16) & 255;
    let green = (color >> 8) & 255;
    let blue = color & 255;
    red = red + Math.trunc((255 - red) * factor);
    green = green + Math.trunc((255 - green) * factor);
    blue = blue + Math.trunc((255 - blue) * factor);
    return (4278190080 | (red << 16) | (green << 8) | blue) >>> 0;
  }
  multiplyColor(color, tintColor) {
    let red = Math.trunc((((color >> 16) & 255) * ((tintColor >> 16) & 255)) / 255);
    let green = Math.trunc((((color >> 8) & 255) * ((tintColor >> 8) & 255)) / 255);
    let blue = Math.trunc(((color & 255) * (tintColor & 255)) / 255);
    return (4278190080 | (red << 16) | (green << 8) | blue) >>> 0;
  }
};
