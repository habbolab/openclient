var TextSearchInputs = class {
  constructor(navigator, window) {
    this._navigator = navigator;
    let childByName = window.findChildByName("search_str");
    this._searchStr = new TextFieldManager(
      this._navigator,
      childByName,
      35,
      this.searchRooms,
      this._navigator?.getText("navigator.search.info") ?? null,
    );
    NavigatorUtil.setProc(window, "search_but", this.onSearchButtonClick);
    true &&
      ((this._searchType = window.findChildByName("search_type")),
      this._searchType != null &&
        (this._searchType.populate([
          this._navigator?.getText("${navigator.navisel.bydefault}") ?? "",
          this._navigator?.getText("${navigator.navisel.byowner}") ?? "",
          this._navigator?.getText("${navigator.navisel.byroomname}") ?? "",
          this._navigator?.getText("${navigator.navisel.bytag}") ?? "",
          this._navigator?.getText("${navigator.navisel.bygroupname}") ?? "",
        ]),
        (this._searchType.selection = 0)));
  }
  static {
    __name(this, "TextSearchInputs");
  }
  _searchStr = null;
  _searchType = null;
  dispose() {
    this._searchStr?.dispose();
    this._searchStr = null;
    this._navigator = null;
  }
  get searchStr() {
    return this._searchStr;
  }
  setText(text, searchType) {
    this._searchStr?.setText(text);
    if (this._searchType != null)
      switch (searchType) {
        case 8:
          this._searchType.selection = 0;
          break;
        case 20:
          this._searchType.selection = 1;
          break;
        case 10:
          this._searchType.selection = 2;
          break;
        case 9:
          this._searchType.selection = 3;
          break;
        case 13:
          this._searchType.selection = 4;
          break;
      }
  }
  onSearchButtonClick = __name((...args) => {
    let event = args[0];
    let window = args[1];
    if (event.type === WindowMouseEvent.CLICK) {
      this.searchRooms();
    }
  }, "onSearchButtonClick");
  searchRooms = __name(() => {
    let text = this._searchStr?.getText() ?? "";
    if (!(text === "" || this._navigator?.mainViewCtrl == null)) {
      if (this._searchType != null)
        switch (this._searchType.selection) {
          case 0:
            this._navigator.mainViewCtrl.startSearch(5, 8, text);
            break;
          case 1:
            this._navigator.mainViewCtrl.startSearch(5, 20, text);
            break;
          case 2:
            this._navigator.mainViewCtrl.startSearch(5, 10, text);
            break;
          case 3:
            this._navigator.mainViewCtrl.startSearch(5, 9, text);
            break;
          case 4:
            this._navigator.mainViewCtrl.startSearch(5, 13, text);
            break;
        }
      else this._navigator.mainViewCtrl.startSearch(5, 8, text);
      this._navigator.trackNavigationDataPoint("Search", "search", text);
    }
  }, "searchRooms");
};
