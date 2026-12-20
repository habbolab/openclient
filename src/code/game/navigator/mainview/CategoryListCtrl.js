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
    let listItem = this._list?.getListItemAt(0);
    if (this._navigator == null || categoriesWithVisitorData == null || listItem == null) return;
    let offsetY = 0;
    let allCategories = this._navigator.data.allCategories;
    let categoryToCurrentUserCountMap = categoriesWithVisitorData.categoryToCurrentUserCountMap;
    let categoryToMaxUserCountMap = categoriesWithVisitorData.categoryToMaxUserCountMap;
    for (let i = 0; i < allCategories.length; i++) {
      let category = allCategories[i];
      if (category.visible) {
        let container = this.getCategoryContainer(listItem, i);
        if (container == null) {
          container = this.createEntry(i);
          container.id = i;
          listItem.addChild(container);
        }
        let value = categoryToCurrentUserCountMap.getValue(category.nodeId) ?? 0;
        let value2 = categoryToMaxUserCountMap.getValue(category.nodeId) ?? 0;
        this.refreshEntry(container, category, value, value2);
        container.y = offsetY;
        offsetY += container.height + CategoryListCtrl.CATEGORY_SPACING;
        container.visible = true;
        listItem.height = NavigatorUtil.getLowestPoint(listItem) > 0 ? NavigatorUtil.getLowestPoint(listItem) + 5 : 0;
      }
    }
    if (this._scrollV != null) {
      this._scrollV.scrollV = 0;
      this._scrollV.visible = true;
    }
  }
  refreshEntry(entry, flatCategory, userCount, maxUserCount) {
    entry.findChildByName("category_name_txt").caption = flatCategory.visibleName;
    entry.findChildByName("arrow_right_icon").visible = true;
    this._userCountRenderer.refreshUserCount(
      maxUserCount,
      entry.findChildByName("enter_category_button"),
      userCount,
      "${navigator.usercounttooltip.users}",
      297,
      35,
    );
  }
  createEntry(index) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_category_selector");
    if (xmlWindow == null) throw new Error("Failed to build category selector");
    this.setProcedureAndId(xmlWindow, index, "enter_category_button", this.onSelectCategory);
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
  onSelectCategory = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator != null) {
      let category = this._navigator.data.allCategories[window.id];
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS, `${category.nodeId}`);
    }
  }, "onSelectCategory");
  getCategoryContainer(list, index) {
    return list.getChildByID(index);
  }
  setProcedureAndId(window, id, childName, callback) {
    let childByName = window.findChildByName(childName);
    if (childByName != null) {
      childByName.procedure = callback;
      childByName.id = id;
    }
  }
};
