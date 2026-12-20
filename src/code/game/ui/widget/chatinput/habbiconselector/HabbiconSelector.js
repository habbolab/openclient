var HabbiconSelector = class HabbiconSelector {
  constructor(chatInputView, anchor, selectorParentContainer) {
    this._chatInputView = chatInputView;
    this._anchor = anchor;
    this._selectorParentContainer = selectorParentContainer;
    this._controller = chatInputView.widget.roomUi?.habbiconController ?? null;
    let assets = chatInputView.widget.assets;
    this._window = chatInputView.widget.windowManager.buildFromXML(
      assets.getAssetByName("habbiconselector_menu_xml").content,
    );
    this._window.visible = false;
    this._selectorParentContainer.addChild(this._window);
    this._sectionList = this._window.findChildByName("habbicon_section_list");
    this._sectionTemplate = this._sectionList.removeListItem(
      this._sectionList.getListItemByName("habbicon_section_template"),
    );
    this._searchInput = this._window.findChildByName("habbicon_search_input");
    this._habbiconSearchPlaceholder = this._window.findChildByName("habbicon_search_placeholder");
    this._habbiconSearchClearButton = this._window.findChildByName("habbicon_search_clear_button");
    this._habbiconOpenHubButton = this._window.findChildByName("habbicon_open_hub_button");
    this._emptyView = this._window.findChildByName("empty_view");
    this._searchInput?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this._searchInput?.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSelectorSearchKeyDown);
    this._habbiconSearchPlaceholder?.addEventListener(WindowMouseEvent.DOWN, this.onSelectorSearchPlaceholderDown);
    this._habbiconSearchClearButton?.addEventListener(WindowMouseEvent.CLICK, this.onSelectorSearchClearClicked);
    this._habbiconOpenHubButton?.addEventListener(WindowMouseEvent.CLICK, this.onSelectorOpenHubClicked);
    this._controller?.addEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this.onControllerDataUpdated);
    this._controller?.addEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this.onControllerDataUpdated);
    this._controller?.addEventListener(
      HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
      this.onSelectorRecentHabbiconsUpdated,
    );
    this.setSearchState(false);
  }
  static {
    __name(this, "HabbiconSelector");
  }
  static SCREEN_LEFT_BORDER = 92;
  static CHAT_BAR_POPUP_OFFSET = 55;
  static MENU_MIN_HEIGHT = 91;
  static MENU_MAX_HEIGHT = 292;
  static TOP_BAR_HEIGHT = 42;
  static BOTTOM_PADDING = 6;
  static GRID_COLUMNS = 5;
  static SLOT_SIZE = 42;
  static SLOT_SPACING = 2;
  static SLOT_FILLED_COLOR = 4280229663;
  static SLOT_EMPTY_COLOR = 4281611316;
  static SLOT_FILLED_HOVER_COLOR = 4280953386;
  static RECENT_LIMIT = 10;
  static SECTION_FAVORITES = "favorites";
  static SECTION_KEY_RECENT = "recent";
  static SECTION_KEY_COLLECTION = "collection";
  static SECTION_SEARCH = "search";
  _controller;
  _window;
  _sectionList;
  _sectionTemplate;
  _searchInput;
  _habbiconSearchPlaceholder;
  _habbiconSearchClearButton;
  _habbiconOpenHubButton;
  _emptyView;
  _childPresets = [];
  _ownedSearchEntries = [];
  _ownedEntriesById = new Map();
  _recentHabbiconIds = [];
  _entriesByWindow = new Map();
  _habbiconWindows = new Map();
  _sectionsDirty = true;
  _layoutDirty = true;
  _recentSectionUpdateDeferred = false;
  _renderedQuery = null;
  dispose() {
    this._controller?.removeEventListener(
      HabbiconControllerEvent.OWNED_HABBICONS_UPDATED,
      this.onControllerDataUpdated,
    );
    this._controller?.removeEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this.onControllerDataUpdated);
    this._controller?.removeEventListener(
      HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
      this.onSelectorRecentHabbiconsUpdated,
    );
    this._controller = null;
    this._searchInput?.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this._searchInput?.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSelectorSearchKeyDown);
    this._searchInput = null;
    this._habbiconSearchPlaceholder?.removeEventListener(WindowMouseEvent.DOWN, this.onSelectorSearchPlaceholderDown);
    this._habbiconSearchPlaceholder = null;
    this._habbiconSearchClearButton?.removeEventListener(WindowMouseEvent.CLICK, this.onSelectorSearchClearClicked);
    this._habbiconSearchClearButton = null;
    this._habbiconOpenHubButton?.removeEventListener(WindowMouseEvent.CLICK, this.onSelectorOpenHubClicked);
    this._habbiconOpenHubButton = null;
    this.clearSections();
    this._window?.dispose();
    this._window = null;
    this._sectionList = null;
    this._sectionTemplate = null;
    this._ownedSearchEntries = [];
    this._ownedEntriesById.clear();
    this._anchor = null;
    this._selectorParentContainer = null;
    this._chatInputView = null;
  }
  get disposed() {
    return this._window == null;
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  toggle() {
    if (this._window != null) {
      if (this._window.visible) {
        this.hide();
        return;
      }
      this._window.visible = true;
      if (this._window.visible) {
        this.applyDeferredRecentSectionUpdate();
        this.renderIfDirty();
        this.alignToAnchor();
        this.focusSearch();
      }
    }
  }
  hide(resetUnseen = true) {
    if (this._window?.visible) {
      this._window.visible = false;
      if (resetUnseen && this._controller != null) {
        this._controller.resetUnseenHabbicons();
        this.invalidateLayout();
      }
    }
  }
  containsWindow(windowModel) {
    return HabbiconSelector.isWindowInTree(windowModel, this._window);
  }
  focusSearch() {
    this._searchInput?.focus();
  }
  alignToAnchor() {
    if (!this._window?.visible || this._anchor == null || this._window.parent == null) return;
    let flashRectangle = new FlashRectangle();
    this._anchor.getGlobalRectangle(flashRectangle);
    let parent = this._window.parent;
    parent.x = flashRectangle.x;
    parent.y = flashRectangle.bottom - HabbiconSelector.CHAT_BAR_POPUP_OFFSET - this._window.height;
    let flashPoint = new FlashPoint();
    parent.getGlobalPosition(flashPoint);
    if (flashPoint.x < HabbiconSelector.SCREEN_LEFT_BORDER) {
      parent.x += HabbiconSelector.SCREEN_LEFT_BORDER - flashPoint.x;
    }
    if (parent.y < 0) {
      parent.y = 0;
    }
  }
  onControllerDataUpdated = __name((event) => {
    this.invalidateSections();
    if (this.visible) {
      this.renderIfDirty();
      this.alignToAnchor();
    }
  }, "onControllerDataUpdated");
  onSelectorRecentHabbiconsUpdated = __name((event) => {
    if (!this.addRecentHabbicon(event.habbiconId)) return;
    if (this.visible) {
      this._recentSectionUpdateDeferred = true;
      return;
    }
    if (this._sectionsDirty) return;
    let previousRecentIndex = this.recentSectionIndex();
    if (this.refreshRecentSectionState()) {
      if (!this.visible || this.normalizedQuery().length > 0) {
        this._layoutDirty = true;
        return;
      }
      this.renderRecentSection(previousRecentIndex);
      this.alignToAnchor();
    }
  }, "onSelectorRecentHabbiconsUpdated");
  applyDeferredRecentSectionUpdate() {
    if (this._recentSectionUpdateDeferred) {
      this._recentSectionUpdateDeferred = false;
      if (!this._sectionsDirty && this.refreshRecentSectionState()) {
        this._layoutDirty = true;
      }
    }
  }
  invalidateSections() {
    this._sectionsDirty = true;
    this._layoutDirty = true;
  }
  invalidateLayout() {
    this._layoutDirty = true;
  }
  renderIfDirty() {
    let query = this.normalizedQuery();
    if (this._renderedQuery !== query) {
      this._layoutDirty = true;
    }
    if (!this._sectionsDirty && !this._layoutDirty) {
      this.setSearchState(query.length > 0);
      return;
    }
    if (this._sectionsDirty) {
      this.refreshSections();
      this._sectionsDirty = false;
    }
    this.refresh(query);
    this._renderedQuery = query;
    this._layoutDirty = false;
  }
  refreshSections() {
    let favoriteEntries = [];
    this._childPresets = [];
    this._ownedSearchEntries = [];
    this._ownedEntriesById = new Map();
    if (this._controller == null) return;
    this.syncRecentHabbiconIds();
    for (let habbicon of this._controller.ownedHabbicons) {
      let entry = this.createEntry(habbicon);
      if (entry != null) {
        this._ownedEntriesById.set(entry.habbiconId, entry);
        this._ownedSearchEntries.push(entry);
        if (entry.favorite) {
          favoriteEntries.push(entry);
        }
      }
    }
    this.sortEntries(this._ownedSearchEntries);
    this.sortEntries(favoriteEntries);
    let recentEntries = this.buildRecentEntries();
    if (favoriteEntries.length > 0) {
      this._childPresets.push(
        new HabbiconSelectorSection(
          HabbiconSelector.SECTION_FAVORITES,
          HabbiconSelector.SECTION_FAVORITES,
          this.localize("habbicons.favourites.title", "Favorites"),
          favoriteEntries,
        ),
      );
    }
    if (recentEntries.length > 0) {
      this._childPresets.push(
        new HabbiconSelectorSection(
          HabbiconSelector.SECTION_KEY_RECENT,
          HabbiconSelector.SECTION_KEY_RECENT,
          this.localize("habbicon.recently.used", "Recently used"),
          recentEntries,
        ),
      );
    }
    this.addOwnedSetSections();
  }
  addOwnedSetSections() {
    if (!(this._controller == null || !this._controller.hasLoadedShopData))
      for (let collection of this._controller.shopCollections) {
        if (collection == null) continue;
        let entries = [];
        for (let r of collection.habbicons ?? []) {
          if (r == null) continue;
          let ownedEntry = this._ownedEntriesById.get(r.habbiconId);
          if (ownedEntry != null) {
            entries.push(ownedEntry);
          }
        }
        if (collection.rewardHabbiconId > 0) {
          let r = this._ownedEntriesById.get(collection.rewardHabbiconId);
          if (r != null) {
            entries.push(r);
          }
        }
        if (entries.length > 0) {
          this._childPresets.push(
            new HabbiconSelectorSection(
              HabbiconSelector.SECTION_KEY_COLLECTION,
              `${HabbiconSelector.SECTION_KEY_COLLECTION}:${collection.collectionId}`,
              this.resolveCollectionTitle(collection),
              entries,
            ),
          );
        }
      }
  }
  buildRecentEntries() {
    let entries = [];
    for (let habbiconId of this._recentHabbiconIds) {
      let entry = this._ownedEntriesById.get(habbiconId);
      if (entry != null) {
        entries.push(entry);
      }
    }
    return entries;
  }
  refreshRecentSectionState() {
    let recentEntries = this.buildRecentEntries();
    let recentIndex = this.recentSectionIndex();
    let recentSection = recentIndex >= 0 ? this._childPresets[recentIndex] : null;
    return recentSection != null && this.sameEntries(recentSection.entries, recentEntries)
      ? false
      : recentEntries.length === 0
        ? recentIndex >= 0
          ? (this._childPresets.splice(recentIndex, 1), true)
          : false
        : recentSection != null
          ? ((recentSection.entries = recentEntries), true)
          : (this._childPresets.splice(
              this.recentInsertIndex(),
              0,
              new HabbiconSelectorSection(
                HabbiconSelector.SECTION_KEY_RECENT,
                HabbiconSelector.SECTION_KEY_RECENT,
                this.localize("habbicon.recently.used", "Recently used"),
                recentEntries,
              ),
            ),
            true);
  }
  renderRecentSection(previousIndex) {
    let recentIndex = this.recentSectionIndex();
    let scrollV = this._sectionList.scrollV;
    if (previousIndex >= 0 && previousIndex < this._sectionList.numListItems) {
      this._sectionList.removeListItemAt(previousIndex)?.dispose();
    }
    if (recentIndex >= 0) {
      this.addSectionAt(recentIndex, this._childPresets[recentIndex]);
    }
    this._emptyView.visible = this._childPresets.length === 0;
    this.updateHeight();
    this._sectionList.scrollV = scrollV;
  }
  recentSectionIndex() {
    return this._childPresets.findIndex((section) => section.type === HabbiconSelector.SECTION_KEY_RECENT);
  }
  recentInsertIndex() {
    return this._childPresets[0]?.type === HabbiconSelector.SECTION_FAVORITES ? 1 : 0;
  }
  sameEntries(entries, otherEntries) {
    return (
      entries != null &&
      otherEntries != null &&
      entries.length === otherEntries.length &&
      entries.every((entry, index) => entry.habbiconId === otherEntries[index].habbiconId)
    );
  }
  createEntry(unknownHabboCommunicationMessagesParserHabbicons1) {
    return unknownHabboCommunicationMessagesParserHabbicons1 == null ||
      (unknownHabboCommunicationMessagesParserHabbicons1.habbiconState !== HabbiconState.OWNED &&
        unknownHabboCommunicationMessagesParserHabbicons1.habbiconState !== HabbiconState.FAVORITED)
      ? null
      : new HabbiconSelectorEntry(
          unknownHabboCommunicationMessagesParserHabbicons1.habbiconId,
          this.resolveEntryName(unknownHabboCommunicationMessagesParserHabbicons1.habbiconId),
          this.seededColor((unknownHabboCommunicationMessagesParserHabbicons1.habbiconId * 37) | 0),
          unknownHabboCommunicationMessagesParserHabbicons1.habbiconState === HabbiconState.FAVORITED,
        );
  }
  resolveEntryName(habbiconId) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(habbiconId);
    return habbiconNameKey != null && habbiconNameKey.length > 0
      ? this.localize(`habbicon_${habbiconNameKey}_name`, habbiconNameKey)
      : "Habbicon";
  }
  resolveCollectionTitle(unknownHabboCommunicationMessagesParserHabbicons3) {
    return unknownHabboCommunicationMessagesParserHabbicons3?.name != null &&
      unknownHabboCommunicationMessagesParserHabbicons3.name.length > 0
      ? this.localize(
          `habbicon_collection_${unknownHabboCommunicationMessagesParserHabbicons3.name}_name`,
          unknownHabboCommunicationMessagesParserHabbicons3.name,
        )
      : "Habbicons";
  }
  localize(key, defaultText) {
    let localization = this._chatInputView?.widget.localizations?.getLocalization(key, defaultText);
    return localization != null && localization.length > 0 ? localization : defaultText;
  }
  sortEntries(entries) {
    entries.sort((left, right) =>
      left.favorite !== right.favorite
        ? left.favorite
          ? -1
          : 1
        : (left.name ?? "") < (right.name ?? "")
          ? -1
          : (left.name ?? "") > (right.name ?? "")
            ? 1
            : left.habbiconId - right.habbiconId,
    );
  }
  refresh(query = null) {
    this.clearSections();
    query ??= this.normalizedQuery();
    this.setSearchState(query.length > 0);
    let resultCount = 0;
    if (query.length > 0) {
      resultCount = this.addSearchResultsSection(query);
      this._emptyView.visible = resultCount === 0;
      this.updateHeight();
      return;
    }
    for (let section of this._childPresets) {
      let matchingEntries = section.entries.filter((entry) => query.length === 0 || entry.searchName.includes(query));
      if (matchingEntries.length !== 0) {
        this.addSection(new HabbiconSelectorSection(section.type, section.key, section.title, matchingEntries));
        resultCount++;
      }
    }
    this._emptyView.visible = resultCount === 0;
    this.updateHeight();
  }
  addSearchResultsSection(query) {
    let matchingEntries = this._ownedSearchEntries.filter((entry) => entry.searchName.includes(query));
    return matchingEntries.length === 0
      ? 0
      : (this.addSection(
          new HabbiconSelectorSection(
            HabbiconSelector.SECTION_SEARCH,
            HabbiconSelector.SECTION_SEARCH,
            this.localize("habbicon.search.results", "Search results"),
            matchingEntries,
          ),
        ),
        1);
  }
  clearSections() {
    if (this._sectionList != null)
      for (this._entriesByWindow = new Map(), this._habbiconWindows = new Map(); this._sectionList.numListItems > 0;)
        this._sectionList.removeListItemAt(0)?.dispose();
  }
  addSection(habbiconSelectorSection) {
    this._sectionList.addListItem(this.createSectionWindow(habbiconSelectorSection));
  }
  addSectionAt(index, habbiconSelectorSection) {
    this._sectionList.addListItemAt(this.createSectionWindow(habbiconSelectorSection), index);
  }
  createSectionWindow(habbiconSelectorSection) {
    let sectionWindow = this._sectionTemplate.clone();
    sectionWindow.visible = true;
    sectionWindow.findChildByName("section_title").caption = habbiconSelectorSection.title;
    let habbiconGrid = sectionWindow.findChildByName("habbicon_grid");
    let itemTemplate = habbiconGrid.getGridItemAt(0);
    habbiconGrid.removeGridItems();
    let length = habbiconSelectorSection.entries.length;
    let rowCount = Math.max(1, Math.ceil(length / HabbiconSelector.GRID_COLUMNS));
    for (let i = 0; i < rowCount * HabbiconSelector.GRID_COLUMNS; i++) {
      let entry = i < length ? habbiconSelectorSection.entries[i] : null;
      let itemWindow = itemTemplate.clone();
      itemWindow.toolTipCaption = entry?.name ?? "";
      this.addWheelListeners(itemWindow);
      let habbiconIcon = itemWindow.findChildByName("habbicon_icon");
      if (habbiconIcon != null) {
        this.addWheelListeners(habbiconIcon);
        if (habbiconIcon.bitmap != null) {
          habbiconIcon.bitmap.dispose();
          habbiconIcon.bitmap = null;
        }
        if (entry != null) {
          habbiconIcon.bitmap = this.createHabbiconBitmap(entry.habbiconId, entry.color);
          habbiconIcon.visible = true;
          habbiconIcon.invalidate();
        } else {
          habbiconIcon.visible = false;
        }
      }
      if (entry != null) {
        itemWindow.addEventListener(WindowMouseEvent.CLICK, this.onHabbiconClicked);
        itemWindow.addEventListener(WindowMouseEvent.OVER, this.onHabbiconHovered);
        itemWindow.addEventListener(WindowMouseEvent.OUT, this.onHabbiconOut);
      }
      itemWindow.mouseThreshold = entry != null ? 0 : 10;
      let habbiconItemBackground = itemWindow.findChildByName("habbicon_item_bg");
      if (habbiconItemBackground != null) {
        this.addWheelListeners(habbiconItemBackground);
        habbiconItemBackground.color =
          entry != null ? HabbiconSelector.SLOT_FILLED_COLOR : HabbiconSelector.SLOT_EMPTY_COLOR;
      }
      if (entry != null && this.isUnseen(entry.habbiconId)) {
        let unseenItemCounter = this._chatInputView.widget.windowManager.createUnseenItemCounter();
        if (unseenItemCounter != null) {
          let childByName = unseenItemCounter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
          if (childByName != null) {
            childByName.caption = "1";
          }
          unseenItemCounter.x = itemWindow.width - unseenItemCounter.width - 1;
          unseenItemCounter.y = 1;
          itemWindow.addChild(unseenItemCounter);
        }
      }
      habbiconGrid.addGridItem(itemWindow);
      this._habbiconWindows.set(itemWindow, true);
      if (entry != null) {
        this._entriesByWindow.set(itemWindow, entry);
      }
    }
    habbiconGrid.height = rowCount * HabbiconSelector.SLOT_SIZE + (rowCount - 1) * HabbiconSelector.SLOT_SPACING;
    sectionWindow.height = 20 + habbiconGrid.height + 2;
    itemTemplate.dispose();
    return sectionWindow;
  }
  updateHeight() {
    if (this._window == null || this._sectionList == null) return;
    let listHeight = Math.min(
      Math.max(46, Math.trunc(this._sectionList.scrollableRegion.height) + 2),
      HabbiconSelector.MENU_MAX_HEIGHT - HabbiconSelector.TOP_BAR_HEIGHT - HabbiconSelector.BOTTOM_PADDING,
    );
    this._sectionList.height = listHeight;
    this._window.height = Math.max(
      HabbiconSelector.MENU_MIN_HEIGHT,
      HabbiconSelector.TOP_BAR_HEIGHT + listHeight + HabbiconSelector.BOTTOM_PADDING,
    );
    this._window.invalidate();
  }
  normalizedQuery() {
    return this._searchInput?.text?.toLowerCase() ?? "";
  }
  onSelectorSearchPlaceholderDown = __name((event) => {
    this._searchInput?.focus();
  }, "onSelectorSearchPlaceholderDown");
  onSearchChanged = __name((event) => {
    this.invalidateLayout();
    this.renderIfDirty();
    this.alignToAnchor();
  }, "onSearchChanged");
  onSelectorSearchKeyDown = __name((windowKeyboardEvent) => {
    if (!(windowKeyboardEvent.keyCode !== Keyboard.ESCAPE || this._searchInput.text.length === 0)) {
      this.clearSearch();
    }
  }, "onSelectorSearchKeyDown");
  onSelectorSearchClearClicked = __name((event) => {
    this.clearSearch();
  }, "onSelectorSearchClearClicked");
  clearSearch() {
    if (this._searchInput != null) {
      this._searchInput.text = "";
    }
    this.invalidateLayout();
    this.renderIfDirty();
    this.alignToAnchor();
  }
  onSelectorOpenHubClicked = __name((event) => {
    this._chatInputView.openHabbiconHub();
    this.hide();
  }, "onSelectorOpenHubClicked");
  onHabbiconClicked = __name((windowMouseEvent) => {
    let entry = this.resolveEntry(windowMouseEvent.window);
    if (entry != null) {
      if (this._controller != null) {
        this._controller.removeUnseenHabbicon(entry.habbiconId);
        this._controller.noteHabbiconUsed(entry.habbiconId);
      } else {
        if (this.addRecentHabbicon(entry.habbiconId)) {
          this._recentSectionUpdateDeferred = true;
        }
      }
      this.sendTriggerHabbicon(entry.habbiconId);
      if (!windowMouseEvent.shiftKey) {
        this.hide(false);
      }
    }
  }, "onHabbiconClicked");
  sendTriggerHabbicon(habbiconId) {
    this._chatInputView.widget.handler.container.connection.send(new TriggerHabbiconMessageComposer(habbiconId));
  }
  isUnseen(habbiconId) {
    return this._controller?.isUnseenHabbicon(habbiconId) ?? false;
  }
  syncRecentHabbiconIds() {
    if (this._controller != null) {
      this._recentHabbiconIds = [...this._controller.recentHabbiconIds];
    }
  }
  addRecentHabbicon(habbiconId) {
    let index = this._recentHabbiconIds.indexOf(habbiconId);
    return habbiconId <= 0 || index === 0
      ? false
      : (index >= 0 && this._recentHabbiconIds.splice(index, 1),
        this._recentHabbiconIds.unshift(habbiconId),
        this._recentHabbiconIds.length > HabbiconSelector.RECENT_LIMIT &&
          (this._recentHabbiconIds.length = HabbiconSelector.RECENT_LIMIT),
        true);
  }
  addWheelListeners(windowModel) {
    windowModel?.addEventListener(WindowMouseEvent.WHEEL, this.onSelectorMouseWheel);
    windowModel?.addEventListener(WindowMouseEvent.WHEEL_HORIZONTAL, this.onSelectorMouseWheel);
  }
  onSelectorMouseWheel = __name((windowMouseEvent) => {
    if (this._sectionList == null) return;
    let horizontal = windowMouseEvent.type === WindowMouseEvent.WHEEL_HORIZONTAL;
    if (
      this._sectionList.scrollWithWheel(
        horizontal ? -windowMouseEvent.delta : windowMouseEvent.delta,
        horizontal || windowMouseEvent.shiftKey,
      )
    ) {
      windowMouseEvent.stopPropagation();
    }
  }, "onSelectorMouseWheel");
  onHabbiconHovered = __name((windowMouseEvent) => {
    let habbiconItemBackground = this.resolveHabbiconWindow(windowMouseEvent.window)?.findChildByName(
      "habbicon_item_bg",
    );
    if (habbiconItemBackground != null) {
      habbiconItemBackground.color = HabbiconSelector.SLOT_FILLED_HOVER_COLOR;
    }
  }, "onHabbiconHovered");
  onHabbiconOut = __name((windowMouseEvent) => {
    let habbiconWindow = this.resolveHabbiconWindow(windowMouseEvent.window);
    let habbiconItemBackground = habbiconWindow?.findChildByName("habbicon_item_bg");
    if (habbiconItemBackground != null) {
      habbiconItemBackground.color = this._entriesByWindow.has(habbiconWindow)
        ? HabbiconSelector.SLOT_FILLED_COLOR
        : HabbiconSelector.SLOT_EMPTY_COLOR;
    }
  }, "onHabbiconOut");
  resolveEntry(windowModel) {
    let habbiconWindow = this.resolveHabbiconWindow(windowModel);
    return habbiconWindow != null ? (this._entriesByWindow.get(habbiconWindow) ?? null) : null;
  }
  resolveHabbiconWindow(windowModel) {
    for (; windowModel != null;) {
      if (this._habbiconWindows.has(windowModel)) return windowModel;
      windowModel = windowModel.parent;
    }
    return null;
  }
  static isWindowInTree(node, root) {
    for (; node != null;) {
      if (node === root) return true;
      node = node.parent;
    }
    return false;
  }
  setSearchState(searching) {
    if (this._habbiconSearchPlaceholder != null) {
      this._habbiconSearchPlaceholder.visible = !searching;
    }
    if (this._habbiconSearchClearButton != null) {
      this._habbiconSearchClearButton.visible = searching;
    }
  }
  seededColor(seed) {
    switch (seed % 6) {
      case 0:
        return 16371247;
      case 1:
        return 15964719;
      case 2:
        return 15695663;
      case 3:
        return 9358143;
      case 4:
        return 5095656;
      default:
        return 12813557;
    }
  }
  createHabbiconBitmap(habbiconId, color) {
    return HabbiconAssetManager.getPreviewBitmap(habbiconId, false)?.clone() ?? new BitmapData(40, 40, false, color);
  }
};
