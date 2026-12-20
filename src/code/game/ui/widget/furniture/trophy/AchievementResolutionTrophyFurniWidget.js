var AchievementResolutionTrophyFurniWidget = class extends RoomWidgetBase {
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, configuration) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._configuration = configuration;
  }
  static {
    __name(this, "AchievementResolutionTrophyFurniWidget");
  }
  _name = "";
  _date = "";
  _message = "";
  _frameTitle = "";
  _headerColor = TrophyTheme.getHeaderColor(TrophyTheme.GOLD);
  _backgroundTheme = TrophyTheme.GOLD;
  _backgroundColor = TrophyTheme.DEFAULT_BACKGROUND_TINT;
  _view = null;
  _viewType = 0;
  get name() {
    return this._name;
  }
  get date() {
    return this._date;
  }
  get message() {
    return this._message;
  }
  get color() {
    return this._backgroundColor;
  }
  get frameTitle() {
    return this._frameTitle;
  }
  get headerColor() {
    return this._headerColor;
  }
  get backgroundTheme() {
    return this._backgroundTheme;
  }
  get configuration() {
    return this._configuration;
  }
  dispose() {
    this._view?.dispose();
    this._view = null;
    this._configuration = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(
        RoomWidgetAchievementResolutionTrophyDataUpdateEvent.UPDATE_TROPHY_DATA,
        this.onObjectUpdate,
      );
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(
      RoomWidgetAchievementResolutionTrophyDataUpdateEvent.UPDATE_TROPHY_DATA,
      this.onObjectUpdate,
    );
  }
  onObjectUpdate = __name((roomWidgetAchievementResolutionTrophyDataUpdateEvent) => {
    this._name = roomWidgetAchievementResolutionTrophyDataUpdateEvent.name;
    this._date = roomWidgetAchievementResolutionTrophyDataUpdateEvent.date;
    this._message = roomWidgetAchievementResolutionTrophyDataUpdateEvent.message;
    this._viewType = roomWidgetAchievementResolutionTrophyDataUpdateEvent.viewType;
    this._backgroundTheme = TrophyTheme.normalize(
      roomWidgetAchievementResolutionTrophyDataUpdateEvent.backgroundTheme >= 0
        ? roomWidgetAchievementResolutionTrophyDataUpdateEvent.backgroundTheme
        : Math.trunc(roomWidgetAchievementResolutionTrophyDataUpdateEvent.color) - 1,
    );
    this._frameTitle =
      roomWidgetAchievementResolutionTrophyDataUpdateEvent.frameTitle !== ""
        ? roomWidgetAchievementResolutionTrophyDataUpdateEvent.frameTitle
        : (this.localizations?.getLocalization("widget.furni.trophy.title", "Trophy") ?? "Trophy");
    this._headerColor =
      roomWidgetAchievementResolutionTrophyDataUpdateEvent.headerColor !== 0
        ? roomWidgetAchievementResolutionTrophyDataUpdateEvent.headerColor
        : TrophyTheme.getHeaderColor(this._backgroundTheme);
    this._backgroundColor =
      roomWidgetAchievementResolutionTrophyDataUpdateEvent.backgroundColor !== 0
        ? roomWidgetAchievementResolutionTrophyDataUpdateEvent.backgroundColor
        : TrophyTheme.DEFAULT_BACKGROUND_TINT;
    this.updateInterface();
  }, "onObjectUpdate");
  updateInterface() {
    switch ((this._view?.dispose(), this._viewType)) {
      default:
        this._view = new TrophyView(this);
    }
    this._view.showInterface();
  }
};
