var NavigatorTab = class {
  constructor(navigator, id, defaultSearchType, tabPageDecorator, searchMsg = 1) {
    this._navigator = navigator;
    this._id = id;
    this._defaultSearchType = defaultSearchType;
    this._tabPageDecorator = tabPageDecorator;
    this._searchMsg = searchMsg;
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
  set selected(selected) {
    this._selected = selected;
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
  set button(button) {
    this._button = button;
  }
};
