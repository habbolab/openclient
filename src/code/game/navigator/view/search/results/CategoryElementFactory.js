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
  getOpenCategoryElement(guestRooms, title, blockIndex = -1, action = SearchResultList.ACTION_NONE, viewMode = -1) {
    if (!this._categoryTemplate || !this._blockResultsView)
      throw new Error("Category templates must be set before rendering.");
    let element = this._categoryTemplate.clone();
    let width = this._blockResultsView.itemListWidth - CategoryElementFactory.MARGIN_LAYOUT_CATEGORY_CONTAINER;
    let height = 16 + this._roomEntryElementFactory.rowEntryTemplateHeight * (guestRooms.length + 1);
    let content = this.requireChild(element, "category_content");
    let controls = this.requireChild(element, "category_controls_itemlist");
    let backButton = this.requireChild(element, "category_back");
    let collapseButton = this.requireChild(element, "category_collapse");
    let nameRegion = this.requireChild(element, "category_name_region");
    let showMoreButton = this.requireChild(element, "category_show_more");
    let addQuickLinkButton = this.requireChild(element, "category_add_quick_link");
    let contentBackground = this.requireChild(element, "category_content_background");
    element.width = width;
    element.height = height;
    this.requireChild(element, "category_name").caption = title;
    backButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryBackClicked.bind(this._blockResultsView)),
    );
    backButton.visible = action === SearchResultList.ACTION_BACK;
    collapseButton.visible = action !== SearchResultList.ACTION_BACK;
    collapseButton.id = blockIndex;
    collapseButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryCollapseClicked.bind(this._blockResultsView)),
    );
    nameRegion.id = blockIndex;
    nameRegion.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryCollapseClicked.bind(this._blockResultsView)),
    );
    showMoreButton.id = blockIndex;
    showMoreButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryShowMoreClicked.bind(this._blockResultsView)),
    );
    showMoreButton.visible = action === SearchResultList.ACTION_SHOW_MORE;
    addQuickLinkButton.id = blockIndex;
    addQuickLinkButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.handleCategoryAddQuickLinkClicked.bind(this._blockResultsView)),
    );
    contentBackground.background = true;
    contentBackground.height = 12 + this._roomEntryElementFactory.rowEntryTemplateHeight * (guestRooms.length + 1);
    addQuickLinkButton.visible =
      this._navigator.currentResults?.searchCodeOriginal.indexOf(ViewMode.OFFICIAL_VIEW_CODE) === -1;
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      let categoryToggleTiles = this.requireListItem(controls, "category_toggle_tiles");
      let categoryToggleRows = this.requireListItem(controls, "category_toggle_rows");
      categoryToggleTiles.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      categoryToggleTiles.id = blockIndex;
      categoryToggleTiles.visible = viewMode === ResultsModeEnum.ROWS;
      categoryToggleRows.addEventListener(
        WindowMouseEvent.CLICK,
        this.wrapCallback(this._blockResultsView.onCategoryToggleModeClicked.bind(this._blockResultsView)),
      );
      categoryToggleRows.id = blockIndex;
      categoryToggleRows.visible = viewMode === ResultsModeEnum.TILES;
    } else {
      let categoryToggleTiles = controls.getListItemByName("category_toggle_tiles");
      let categoryToggleRows = controls.getListItemByName("category_toggle_rows");
      if (categoryToggleTiles != null) {
        controls.removeListItem(categoryToggleTiles)?.dispose();
      }
      if (categoryToggleRows != null) {
        controls.removeListItem(categoryToggleRows)?.dispose();
      }
    }
    controls.arrangeListItems();
    if (viewMode === ResultsModeEnum.ROWS) {
      content.spacing = 0;
    }
    let oddRowColor = 9412607;
    let evenRowColor = -1;
    let rowCounter = 1;
    let tileContainer = null;
    for (let guestRoom of guestRooms) {
      let rowColor = rowCounter % 2 === 0 ? evenRowColor : oddRowColor;
      if (viewMode === ResultsModeEnum.ROWS) {
        content.addListItem(this._roomEntryElementFactory.getNewRowElement(guestRoom, rowColor));
        rowCounter++;
      } else {
        if (!tileContainer) {
          tileContainer = this._roomEntryElementFactory.getNewTileContainerElement();
          content.addListItem(tileContainer);
          tileContainer.addEventListener(
            WindowMouseEvent.WHEEL,
            this.wrapCallback((wheelEvent) => {
              this._blockResultsView?.itemList?.scrollWithWheel(wheelEvent.delta);
            }),
          );
        }
        tileContainer.addListItem(this._roomEntryElementFactory.getNewTileElement(guestRoom, rowColor));
        if (tileContainer.numListItems >= RoomEntryElementFactory.TILES_PER_CONTAINER) {
          tileContainer = null;
          rowCounter++;
        }
      }
    }
    content.arrangeListItems();
    return element;
  }
  getCollapsedCategoryElement(title, blockIndex = -1, action = SearchResultList.ACTION_NONE) {
    if (!this._collapsedCategoryTemplate || !this._blockResultsView)
      throw new Error("Collapsed category template must be set before rendering.");
    let element = this._collapsedCategoryTemplate.clone();
    let showMoreButton = this.requireChild(element, "category_show_more");
    let expandButton = this.requireChild(element, "category_expand");
    let nameRegion = this.requireChild(element, "category_name_region");
    let addQuickLinkButton = this.requireChild(element, "category_add_quick_link");
    this.requireChild(element, "category_name").caption = title;
    showMoreButton.id = blockIndex;
    showMoreButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryShowMoreClicked.bind(this._blockResultsView)),
    );
    showMoreButton.visible = action === SearchResultList.ACTION_SHOW_MORE;
    expandButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryExpandClicked.bind(this._blockResultsView)),
    );
    expandButton.id = blockIndex;
    nameRegion.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.onCategoryExpandClicked.bind(this._blockResultsView)),
    );
    nameRegion.id = blockIndex;
    addQuickLinkButton.addEventListener(
      WindowMouseEvent.CLICK,
      this.wrapCallback(this._blockResultsView.handleCategoryAddQuickLinkClicked.bind(this._blockResultsView)),
    );
    addQuickLinkButton.id = blockIndex;
    addQuickLinkButton.visible =
      this._navigator.currentResults?.searchCodeOriginal.indexOf(ViewMode.OFFICIAL_VIEW_CODE) === -1;
    element.width = this._blockResultsView.itemListWidth - CategoryElementFactory.MARGIN_LAYOUT_CATEGORY_CONTAINER;
    this.requireChild(element, "category_controls_itemlist").arrangeListItems();
    return element;
  }
  getNoResultsElement() {
    if (!this._noResultsTemplate) throw new Error("No-results template must be set before rendering.");
    return this._noResultsTemplate.clone();
  }
  requireChild(parent, name) {
    let child = parent.findChildByName(name);
    if (child == null) throw new Error(`Missing category child window: ${name}`);
    return child;
  }
  requireListItem(parent, name) {
    let listItem = parent.getListItemByName(name);
    if (listItem == null) throw new Error(`Missing category list item: ${name}`);
    return listItem;
  }
  wrapCallback(callback) {
    return callback;
  }
};
