var QuickLinksView = class {
  static {
    __name(this, "QuickLinksView");
  }
  _navigator;
  _template = null;
  _itemList = null;
  _linkSearches = [];
  _savedSearchIds = [];
  constructor(navigator) {
    this._navigator = navigator;
  }
  set itemList(itemList) {
    this._itemList = itemList;
  }
  set template(template) {
    this._template = template;
  }
  setQuickLinks(e) {
    if (!(!this._itemList || !this._template)) {
      this._itemList.destroyListItems();
      this._linkSearches = [];
      this._savedSearchIds = [];
      for (let i = 0; i < e.length; i++) {
        let r = this._template.clone();
        let a = e[i];
        let childByName = r.findChildByName("quick_link_text");
        r.id = i;
        childByName.caption =
          this._navigator.localization.getLocalization(`navigator.searchcode.title.${a.searchCode}`, a.searchCode) +
          (a.filter !== "" ? ` - ${a.filter}` : "");
        if (a.searchCode.indexOf("category__") === 0) {
          childByName.caption = a.searchCode.substring(10) + (a.filter !== "" ? ` - ${a.filter}` : "");
        }
        r.procedure = this.listItemProcedure.bind(this);
        this._linkSearches.push(new SearchContext(a.searchCode, a.filter));
        this._savedSearchIds.push(a.id);
        this._itemList.addListItem(r);
      }
    }
  }
  listItemProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel instanceof RegionController) {
        if (this._linkSearches.length > windowModel.id) {
          let r = this._linkSearches[windowModel.id];
          this._navigator.performSearchByContext(r);
          this._navigator.trackEventLog(
            "savedsearch.execute",
            "SavedSearch",
            HabboNewNavigator.getEventLogExtraStringFromSearch(r.searchCode, r.filtering),
          );
        }
      } else if (windowModel instanceof ContainerButtonController) {
        this._navigator.deleteSavedSearch(this._savedSearchIds[windowModel.parent.id]);
      }
      return;
    }
    if (windowEvent.type === WindowMouseEvent.OVER || windowEvent.type === WindowMouseEvent.OUT) {
      let r = windowEvent.type === WindowMouseEvent.OVER;
      if (windowModel instanceof RegionController) {
        windowModel.getChildAt(1).visible = r;
      } else {
        if (windowModel instanceof ContainerButtonController) {
          windowModel.visible = r;
        }
      }
    }
  }
};
