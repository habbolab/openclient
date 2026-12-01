var CategoryListCtrl = class CategoryListCtrl {
  constructor(e) {
    this._navigator = e;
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
    let e = this._navigator?.data.categoriesWithVisitorData;
    let t = this._list?.getListItemAt(0);
    if (this._navigator == null || e == null || t == null) return;
    let r = 0;
    let a = this._navigator.data.allCategories;
    let s = e.categoryToCurrentUserCountMap;
    let o = e.categoryToMaxUserCountMap;
    for (let d = 0; d < a.length; d++) {
      let c = a[d];
      if (c.visible) {
        let f = this.getCategoryContainer(t, d);
        if (f == null) {
          f = this.createEntry(d);
          f.id = d;
          t.addChild(f);
        }
        let l = s.getValue(c.nodeId) ?? 0;
        let b = o.getValue(c.nodeId) ?? 0;
        this.refreshEntry(f, c, l, b);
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
  refreshEntry(e, t, r, a) {
    e.findChildByName("category_name_txt").caption = t.visibleName;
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
    let t = this._navigator?.getXmlWindow("grs_category_selector");
    if (t == null) throw new Error("Failed to build category selector");
    this.setProcedureAndId(t, e, "enter_category_button", this.onSelectCategory);
    this._navigator?.refreshButton(t, "navi_room_icon", true, null, 0);
    return t;
  }
  set content(e) {
    this._content = e;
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
  setProcedureAndId(e, t, r, a) {
    let s = e.findChildByName(r);
    if (s != null) {
      s.procedure = a;
      s.id = t;
    }
  }
};
