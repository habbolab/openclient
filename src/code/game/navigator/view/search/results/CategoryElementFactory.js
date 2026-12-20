var CategoryElementFactory = class CategoryElementFactory {
  static {
    __name(this, "CategoryElementFactory");
  }
  static MARGIN_LAYOUT_CATEGORY_CONTAINER = 13;
  _navigator;
  _blockResultsView = null;
  _roomEntryElementFactory;
  _categoryTemplate = null;
  _collapsedCategoryTemplate = null;
  _noResultsTemplate = null;
  constructor(navigator, roomEntryElementFactory) {
    this._navigator = navigator;
    this._roomEntryElementFactory = roomEntryElementFactory;
  }
  set blockResultsView(blockResultsView) {
    this._blockResultsView = blockResultsView;
  }
  set categoryTemplate(categoryTemplate) {
    this._categoryTemplate = categoryTemplate;
  }
  set collapsedCategoryTemplate(collapsedCategoryTemplate) {
    this._collapsedCategoryTemplate = collapsedCategoryTemplate;
  }
  set noResultsTemplate(noResultsTemplate) {
    this._noResultsTemplate = noResultsTemplate;
  }
  getOpenCategoryElement(e, t, r = -1, a = SearchResultList.ACTION_NONE, s = -1) {
    if (!this._categoryTemplate || !this._blockResultsView)
      throw new Error("Category templates must be set before rendering.");
    let o = this._categoryTemplate.clone();
    let d = this._blockResultsView.itemListWidth - CategoryElementFactory.MARGIN_LAYOUT_CATEGORY_CONTAINER;
    let c = 16 + this._roomEntryElementFactory.rowEntryTemplateHeight * (e.length + 1);
    let f = this.requireChild(o, "category_content");
    let l = this.requireChild(o, "category_controls_itemlist");
    let b = this.requireChild(o, "category_back");
    let _ = this.requireChild(o, "category_collapse");
    let u = this.requireChild(o, "category_name_region");
    let p = this.requireChild(o, "category_show_more");
    let m = this.requireChild(o, "category_add_quick_link");
    let v = this.requireChild(o, "category_content_background");
    o.width = d;
    o.height = c;
    this.requireChild(o, "category_name").caption = t;
    b.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryBackClicked.bind(this._blockResultsView)),
    );
    b.visible = a === SearchResultList.ACTION_BACK;
    _.visible = a !== SearchResultList.ACTION_BACK;
    _.id = r;
    _.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryCollapseClicked.bind(this._blockResultsView)),
    );
    u.id = r;
    u.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryCollapseClicked.bind(this._blockResultsView)),
    );
    p.id = r;
    p.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryShowMoreClicked.bind(this._blockResultsView)),
    );
    p.visible = a === SearchResultList.ACTION_SHOW_MORE;
    m.id = r;
    m.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.handleCategoryAddQuickLinkClicked.bind(this._blockResultsView)),
    );
    v.background = true;
    v.height = 12 + this._roomEntryElementFactory.rowEntryTemplateHeight * (e.length + 1);
    m.visible = this._navigator.currentResults?.searchCodeOriginal.indexOf(ViewMode.OFFICIAL_VIEW_CODE) === -1;
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      let T = this.requireListItem(l, "category_toggle_tiles");
      let k = this.requireListItem(l, "category_toggle_rows");
      T.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      T.id = r;
      T.visible = s === ResultsModeEnum.ROWS;
      k.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      k.id = r;
      k.visible = s === ResultsModeEnum.TILES;
    } else {
      let listItemByName = l.getListItemByName("category_toggle_tiles");
      let listItemByName2 = l.getListItemByName("category_toggle_rows");
      if (listItemByName != null) {
        l.removeListItem(listItemByName)?.dispose();
      }
      if (listItemByName2 != null) {
        l.removeListItem(listItemByName2)?.dispose();
      }
    }
    l.arrangeListItems();
    if (s === ResultsModeEnum.ROWS) {
      f.spacing = 0;
    }
    let w = 9412607;
    let I = -1;
    let C = 1;
    let W = null;
    for (let T of e) {
      let k = C % 2 === 0 ? I : w;
      if (s === ResultsModeEnum.ROWS) {
        f.addListItem(this._roomEntryElementFactory.getNewRowElement(T, k));
        C++;
      } else {
        if (!W) {
          W = this._roomEntryElementFactory.getNewTileContainerElement();
          f.addListItem(W);
          W.addEventListener(
            WindowMouseEvent.WHEEL,
            this.wrapCallback((S) => {
              this._blockResultsView?.itemList?.scrollWithWheel(S.delta);
            }),
          );
        }
        W.addListItem(this._roomEntryElementFactory.getNewTileElement(T, k));
        if (W.numListItems >= RoomEntryElementFactory.TILES_PER_CONTAINER) {
          W = null;
          C++;
        }
      }
    }
    f.arrangeListItems();
    return o;
  }
  getCollapsedCategoryElement(e, t = -1, r = SearchResultList.ACTION_NONE) {
    if (!this._collapsedCategoryTemplate || !this._blockResultsView)
      throw new Error("Collapsed category template must be set before rendering.");
    let a = this._collapsedCategoryTemplate.clone();
    let s = this.requireChild(a, "category_show_more");
    let o = this.requireChild(a, "category_expand");
    let d = this.requireChild(a, "category_name_region");
    let c = this.requireChild(a, "category_add_quick_link");
    this.requireChild(a, "category_name").caption = e;
    s.id = t;
    s.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryShowMoreClicked.bind(this._blockResultsView)),
    );
    s.visible = r === SearchResultList.ACTION_SHOW_MORE;
    o.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryExpandClicked.bind(this._blockResultsView)),
    );
    o.id = t;
    d.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryExpandClicked.bind(this._blockResultsView)),
    );
    d.id = t;
    c.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.handleCategoryAddQuickLinkClicked.bind(this._blockResultsView)),
    );
    c.id = t;
    c.visible = this._navigator.currentResults?.searchCodeOriginal.indexOf(ViewMode.OFFICIAL_VIEW_CODE) === -1;
    a.width = this._blockResultsView.itemListWidth - CategoryElementFactory.MARGIN_LAYOUT_CATEGORY_CONTAINER;
    this.requireChild(a, "category_controls_itemlist").arrangeListItems();
    return a;
  }
  getNoResultsElement() {
    if (!this._noResultsTemplate) throw new Error("No-results template must be set before rendering.");
    return this._noResultsTemplate.clone();
  }
  requireChild(e, t) {
    let childByName = e.findChildByName(t);
    if (childByName == null) throw new Error(`Missing category child window: ${t}`);
    return childByName;
  }
  requireListItem(e, t) {
    let listItemByName = e.getListItemByName(t);
    if (listItemByName == null) throw new Error(`Missing category list item: ${t}`);
    return listItemByName;
  }
  wrapCallback(e) {
    return e;
  }
};
