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
  setQuickLinks(quickLinks) {
    if (!(!this._itemList || !this._template)) {
      this._itemList.destroyListItems();
      this._linkSearches = [];
      this._savedSearchIds = [];
      for (let i = 0; i < quickLinks.length; i++) {
        let quickLinkItem = this._template.clone();
        let quickLink = quickLinks[i];
        let quickLinkText = quickLinkItem.findChildByName("quick_link_text");
        quickLinkItem.id = i;
        quickLinkText.caption =
          this._navigator.localization.getLocalization(
            `navigator.searchcode.title.${quickLink.searchCode}`,
            quickLink.searchCode,
          ) + (quickLink.filter !== "" ? ` - ${quickLink.filter}` : "");
        if (quickLink.searchCode.indexOf("category__") === 0) {
          quickLinkText.caption =
            quickLink.searchCode.substring(10) + (quickLink.filter !== "" ? ` - ${quickLink.filter}` : "");
        }
        quickLinkItem.procedure = this.listItemProcedure.bind(this);
        this._linkSearches.push(new SearchContext(quickLink.searchCode, quickLink.filter));
        this._savedSearchIds.push(quickLink.id);
        this._itemList.addListItem(quickLinkItem);
      }
    }
  }
  listItemProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel instanceof RegionController) {
        if (this._linkSearches.length > windowModel.id) {
          let linkSearch = this._linkSearches[windowModel.id];
          this._navigator.performSearchByContext(linkSearch);
          this._navigator.trackEventLog(
            "savedsearch.execute",
            "SavedSearch",
            HabboNewNavigator.getEventLogExtraStringFromSearch(linkSearch.searchCode, linkSearch.filtering),
          );
        }
      } else if (windowModel instanceof ContainerButtonController) {
        this._navigator.deleteSavedSearch(this._savedSearchIds[windowModel.parent.id]);
      }
      return;
    }
    if (windowEvent.type === WindowMouseEvent.OVER || windowEvent.type === WindowMouseEvent.OUT) {
      let isOver = windowEvent.type === WindowMouseEvent.OVER;
      if (windowModel instanceof RegionController) {
        windowModel.getChildAt(1).visible = isOver;
      } else {
        if (windowModel instanceof ContainerButtonController) {
          windowModel.visible = isOver;
        }
      }
    }
  }
};
