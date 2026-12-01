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
  constructor(e, t) {
    this._navigator = e;
    this._roomEntryElementFactory = t;
  }
  set blockResultsView(e) {
    this._blockResultsView = e;
  }
  set categoryTemplate(e) {
    this._categoryTemplate = e;
  }
  set collapsedCategoryTemplate(e) {
    this._collapsedCategoryTemplate = e;
  }
  set noResultsTemplate(e) {
    this._noResultsTemplate = e;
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
      let R = this.requireListItem(l, "category_toggle_tiles");
      let k = this.requireListItem(l, "category_toggle_rows");
      R.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      R.id = r;
      R.visible = s === ResultsModeEnum.ROWS;
      k.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      k.id = r;
      k.visible = s === ResultsModeEnum.TILES;
    } else {
      let R = l.getListItemByName("category_toggle_tiles");
      let k = l.getListItemByName("category_toggle_rows");
      if (R != null) {
        l.removeListItem(R)?.dispose();
      }
      if (k != null) {
        l.removeListItem(k)?.dispose();
      }
    }
    l.arrangeListItems();
    if (s === ResultsModeEnum.ROWS) {
      f.spacing = 0;
    }
    let w = 9412607;
    let I = -1;
    let C = 1;
    let E = null;
    for (let R of e) {
      let k = C % 2 === 0 ? I : w;
      if (s === ResultsModeEnum.ROWS) {
        f.addListItem(this._roomEntryElementFactory.getNewRowElement(R, k));
        C++;
      } else {
        if (!E) {
          E = this._roomEntryElementFactory.getNewTileContainerElement();
          f.addListItem(E);
          E.addEventListener(
            WindowMouseEvent.WHEEL,
            this.wrapCallback((S) => {
              this._blockResultsView?.itemList?.scrollWithWheel(S.delta);
            }),
          );
        }
        E.addListItem(this._roomEntryElementFactory.getNewTileElement(R, k));
        if (E.numListItems >= RoomEntryElementFactory.TILES_PER_CONTAINER) {
          E = null;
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
    let r = e.findChildByName(t);
    if (r == null) throw new Error(`Missing category child window: ${t}`);
    return r;
  }
  requireListItem(e, t) {
    let r = e.getListItemByName(t);
    if (r == null) throw new Error(`Missing category list item: ${t}`);
    return r;
  }
  wrapCallback(e) {
    return e;
  }
};
