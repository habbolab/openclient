var CategoryListCtrl = class CategoryListCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._userCountRenderer = new UserCountRenderer(this._navigator);
  }
  static {
    __name(this, "CategoryListCtrl");
  }
  static CATEGORY_SPACING = 5;
  _content = null;
  _list = null;
  _scrollV = null;
  _userCountRenderer;
  dispose() {
    this._userCountRenderer.dispose();
    this._navigator = null;
  }
  refresh() {
    let categoriesWithVisitorData = this._navigator?.data.categoriesWithVisitorData;
    let t = this._list?.getListItemAt(0);
    if (this._navigator == null || categoriesWithVisitorData == null || t == null) return;
    let r = 0;
    let allCategories = this._navigator.data.allCategories;
    let categoryToCurrentUserCountMap = categoriesWithVisitorData.categoryToCurrentUserCountMap;
    let categoryToMaxUserCountMap = categoriesWithVisitorData.categoryToMaxUserCountMap;
    for (let i = 0; i < allCategories.length; i++) {
      let c = allCategories[i];
      if (c.visible) {
        let f = this.getCategoryContainer(t, i);
        if (f == null) {
          f = this.createEntry(i);
          f.id = i;
          t.addChild(f);
        }
        let value = categoryToCurrentUserCountMap.getValue(c.nodeId) ?? 0;
        let value2 = categoryToMaxUserCountMap.getValue(c.nodeId) ?? 0;
        this.refreshEntry(f, c, value, value2);
        f.y = r;
        r += f.height + CategoryListCtrl.CATEGORY_SPACING;
        f.visible = true;
        t.height = NavigatorUtil.getLowestPoint(t) > 0 ? NavigatorUtil.getLowestPoint(t) + 5 : 0;
      }
    }
    if (this._scrollV != null) {
      this._scrollV.scrollV = 0;
      this._scrollV.visible = true;
    }
  }
  refreshEntry(e, flatCategory, r, a) {
    e.findChildByName("category_name_txt").caption = flatCategory.visibleName;
    e.findChildByName("arrow_right_icon").visible = true;
    this._userCountRenderer.refreshUserCount(
      a,
      e.findChildByName("enter_category_button"),
      r,
      "${navigator.usercounttooltip.users}",
      297,
      35,
    );
  }
  createEntry(e) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_category_selector");
    if (xmlWindow == null) throw new Error("Failed to build category selector");
    this.setProcedureAndId(xmlWindow, e, "enter_category_button", this.onSelectCategory);
    this._navigator?.refreshButton(xmlWindow, "navi_room_icon", true, null, 0);
    return xmlWindow;
  }
  set content(content) {
    this._content = content;
    this._list = this._content?.findChildByName("item_list_category");
    this._scrollV = this._content?.findChildByName("scroller");
  }
  get content() {
    return this._content;
  }
  onSelectCategory = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._navigator != null) {
      let r = this._navigator.data.allCategories[t.id];
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS, `${r.nodeId}`);
    }
  }, "onSelectCategory");
  getCategoryContainer(e, t) {
    return e.getChildByID(t);
  }
  setProcedureAndId(e, t, r, callback) {
    let childByName = e.findChildByName(r);
    if (childByName != null) {
      childByName.procedure = callback;
      childByName.id = t;
    }
  }
};
