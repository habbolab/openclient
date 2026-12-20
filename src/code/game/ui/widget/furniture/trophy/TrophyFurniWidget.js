var TrophyFurniWidget = class TrophyFurniWidget extends RoomWidgetBase {
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, configuration) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._configuration = configuration;
  }
  static {
    __name(this, "TrophyFurniWidget");
  }
  static VIEW_NIKO_SILVER = 10;
  static VIEW_NIKO_GOLD = 20;
  _name = "";
  _date = "";
  _message = "";
  _backgroundTheme = TrophyTheme.GOLD;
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
    return TrophyTheme.DEFAULT_BACKGROUND_TINT;
  }
  get frameTitle() {
    return this.localizations?.getLocalization("widget.furni.trophy.title", "Trophy") ?? "Trophy";
  }
  get headerColor() {
    return TrophyTheme.getHeaderColor(this._backgroundTheme);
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
      eventDispatcher.addEventListener?.(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, this.onObjectUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, this.onObjectUpdate);
  }
  onObjectUpdate = __name((roomWidgetTrophyDataUpdateEvent) => {
    this._name = roomWidgetTrophyDataUpdateEvent.name;
    this._date = roomWidgetTrophyDataUpdateEvent.date;
    this._message = roomWidgetTrophyDataUpdateEvent.message;
    this._backgroundTheme = TrophyTheme.normalize(roomWidgetTrophyDataUpdateEvent.color - 1);
    this._viewType = roomWidgetTrophyDataUpdateEvent.viewType;
    this.updateInterface();
  }, "onObjectUpdate");
  updateInterface() {
    switch ((this._view?.dispose(), this._viewType)) {
      case TrophyFurniWidget.VIEW_NIKO_GOLD:
      case TrophyFurniWidget.VIEW_NIKO_SILVER:
        this._view = new NikoTrophyView(this, this._viewType);
        break;
      default:
        this._view = new TrophyView(this);
    }
    this._view.showInterface();
  }
};
