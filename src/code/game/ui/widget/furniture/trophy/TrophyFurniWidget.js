var TrophyFurniWidget = class TrophyFurniWidget extends RoomWidgetBase {
  constructor(t, r, a, s, o) {
    super(t, r, a, s);
    this._configuration = o;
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
  registerUpdateEvents(t) {
    if (t != null) {
      t.addEventListener?.(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, this.onObjectUpdate);
      super.registerUpdateEvents(t);
    }
  }
  unregisterUpdateEvents(t) {
    t?.removeEventListener?.(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, this.onObjectUpdate);
  }
  onObjectUpdate = __name((t) => {
    this._name = t.name;
    this._date = t.date;
    this._message = t.message;
    this._backgroundTheme = TrophyTheme.normalize(t.color - 1);
    this._viewType = t.viewType;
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
