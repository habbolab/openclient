var NavigatorTab = class {
  constructor(e, t, r, a, s = 1) {
    this._navigator = e;
    this._id = t;
    this._defaultSearchType = r;
    this._tabPageDecorator = a;
    this._searchMsg = s;
  }
  static {
    __name(this, "Tab");
  }
  _button = null;
  _selected = false;
  sendSearchRequest() {
    if (this._navigator.getProperty("navigator.2014.personalized.navigator") === "true" && this.id === Tabs.TAB_ROOMS) {
      this._defaultSearchType = Tabs.SEARCHTYPE_RECOMMENDED_ROOMS;
    }
    this._navigator.mainViewCtrl?.startSearch(this._id, this._defaultSearchType, "-1", this._searchMsg);
  }
  set selected(e) {
    this._selected = e;
  }
  get id() {
    return this._id;
  }
  get defaultSearchType() {
    return this._defaultSearchType;
  }
  get selected() {
    return this._selected;
  }
  get tabPageDecorator() {
    return this._tabPageDecorator;
  }
  get searchMsg() {
    return this._searchMsg;
  }
  get button() {
    return this._button;
  }
  set button(e) {
    this._button = e;
  }
};
