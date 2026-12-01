var QuickLinksView = class {
  static {
    __name(this, "QuickLinksView");
  }
  _navigator;
  _template = null;
  _itemList = null;
  _linkSearches = [];
  _savedSearchIds = [];
  constructor(e) {
    this._navigator = e;
  }
  set itemList(e) {
    this._itemList = e;
  }
  set template(e) {
    this._template = e;
  }
  setQuickLinks(e) {
    if (!(!this._itemList || !this._template)) {
      this._itemList.destroyListItems();
      this._linkSearches = [];
      this._savedSearchIds = [];
      for (let t = 0; t < e.length; t++) {
        let r = this._template.clone();
        let a = e[t];
        let s = r.findChildByName("quick_link_text");
        r.id = t;
        s.caption =
          this._navigator.localization.getLocalization(`navigator.searchcode.title.${a.searchCode}`, a.searchCode) +
          (a.filter !== "" ? ` - ${a.filter}` : "");
        if (a.searchCode.indexOf("category__") === 0) {
          s.caption = a.searchCode.substring(10) + (a.filter !== "" ? ` - ${a.filter}` : "");
        }
        r.procedure = this.listItemProcedure.bind(this);
        this._linkSearches.push(new SearchContext(a.searchCode, a.filter));
        this._savedSearchIds.push(a.id);
        this._itemList.addListItem(r);
      }
    }
  }
  listItemProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      if (t instanceof RegionController) {
        if (this._linkSearches.length > t.id) {
          let r = this._linkSearches[t.id];
          this._navigator.performSearchByContext(r);
          this._navigator.trackEventLog(
            "savedsearch.execute",
            "SavedSearch",
            HabboNewNavigator.getEventLogExtraStringFromSearch(r.searchCode, r.filtering),
          );
        }
      } else if (t instanceof ContainerButtonController) {
        this._navigator.deleteSavedSearch(this._savedSearchIds[t.parent.id]);
      }
      return;
    }
    if (e.type === WindowMouseEvent.OVER || e.type === WindowMouseEvent.OUT) {
      let r = e.type === WindowMouseEvent.OVER;
      if (t instanceof RegionController) {
        t.getChildAt(1).visible = r;
      } else {
        if (t instanceof ContainerButtonController) {
          t.visible = r;
        }
      }
    }
  }
};
