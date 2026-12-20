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
  hide(e = true) {
    if (this._window?.visible) {
      this._window.visible = false;
      if (e && this._controller != null) {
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
  onControllerDataUpdated = __name((e) => {
    this.invalidateSections();
    if (this.visible) {
      this.renderIfDirty();
      this.alignToAnchor();
    }
  }, "onControllerDataUpdated");
  onSelectorRecentHabbiconsUpdated = __name((e) => {
    if (!this.addRecentHabbicon(e.habbiconId)) return;
    if (this.visible) {
      this._recentSectionUpdateDeferred = true;
      return;
    }
    if (this._sectionsDirty) return;
    let t = this.recentSectionIndex();
    if (this.refreshRecentSectionState()) {
      if (!this.visible || this.normalizedQuery().length > 0) {
        this._layoutDirty = true;
        return;
      }
      this.renderRecentSection(t);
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
    let e = this.normalizedQuery();
    if (this._renderedQuery !== e) {
      this._layoutDirty = true;
    }
    if (!this._sectionsDirty && !this._layoutDirty) {
      this.setSearchState(e.length > 0);
      return;
    }
    if (this._sectionsDirty) {
      this.refreshSections();
      this._sectionsDirty = false;
    }
    this.refresh(e);
    this._renderedQuery = e;
    this._layoutDirty = false;
  }
  refreshSections() {
    let e = [];
    this._childPresets = [];
    this._ownedSearchEntries = [];
    this._ownedEntriesById = new Map();
    if (this._controller == null) return;
    this.syncRecentHabbiconIds();
    for (let r of this._controller.ownedHabbicons) {
      let entry = this.createEntry(r);
      if (entry != null) {
        this._ownedEntriesById.set(entry.habbiconId, entry);
        this._ownedSearchEntries.push(entry);
        if (entry.favorite) {
          e.push(entry);
        }
      }
    }
    this.sortEntries(this._ownedSearchEntries);
    this.sortEntries(e);
    let t = this.buildRecentEntries();
    if (e.length > 0) {
      this._childPresets.push(
        new HabbiconSelectorSection(
          HabbiconSelector.SECTION_FAVORITES,
          HabbiconSelector.SECTION_FAVORITES,
          this.localize("habbicons.favourites.title", "Favorites"),
          e,
        ),
      );
    }
    if (t.length > 0) {
      this._childPresets.push(
        new HabbiconSelectorSection(
          HabbiconSelector.SECTION_KEY_RECENT,
          HabbiconSelector.SECTION_KEY_RECENT,
          this.localize("habbicon.recently.used", "Recently used"),
          t,
        ),
      );
    }
    this.addOwnedSetSections();
  }
  addOwnedSetSections() {
    if (!(this._controller == null || !this._controller.hasLoadedShopData))
      for (let e of this._controller.shopCollections) {
        if (e == null) continue;
        let t = [];
        for (let r of e.habbicons ?? []) {
          if (r == null) continue;
          let a = this._ownedEntriesById.get(r.habbiconId);
          if (a != null) {
            t.push(a);
          }
        }
        if (e.rewardHabbiconId > 0) {
          let r = this._ownedEntriesById.get(e.rewardHabbiconId);
          if (r != null) {
            t.push(r);
          }
        }
        if (t.length > 0) {
          this._childPresets.push(
            new HabbiconSelectorSection(
              HabbiconSelector.SECTION_KEY_COLLECTION,
              `${HabbiconSelector.SECTION_KEY_COLLECTION}:${e.collectionId}`,
              this.resolveCollectionTitle(e),
              t,
            ),
          );
        }
      }
  }
  buildRecentEntries() {
    let e = [];
    for (let t of this._recentHabbiconIds) {
      let r = this._ownedEntriesById.get(t);
      if (r != null) {
        e.push(r);
      }
    }
    return e;
  }
  refreshRecentSectionState() {
    let e = this.buildRecentEntries();
    let t = this.recentSectionIndex();
    let r = t >= 0 ? this._childPresets[t] : null;
    return r != null && this.sameEntries(r.entries, e)
      ? false
      : e.length === 0
        ? t >= 0
          ? (this._childPresets.splice(t, 1), true)
          : false
        : r != null
          ? ((r.entries = e), true)
          : (this._childPresets.splice(
              this.recentInsertIndex(),
              0,
              new HabbiconSelectorSection(
                HabbiconSelector.SECTION_KEY_RECENT,
                HabbiconSelector.SECTION_KEY_RECENT,
                this.localize("habbicon.recently.used", "Recently used"),
                e,
              ),
            ),
            true);
  }
  renderRecentSection(e) {
    let t = this.recentSectionIndex();
    let scrollV = this._sectionList.scrollV;
    if (e >= 0 && e < this._sectionList.numListItems) {
      this._sectionList.removeListItemAt(e)?.dispose();
    }
    if (t >= 0) {
      this.addSectionAt(t, this._childPresets[t]);
    }
    this._emptyView.visible = this._childPresets.length === 0;
    this.updateHeight();
    this._sectionList.scrollV = scrollV;
  }
  recentSectionIndex() {
    return this._childPresets.findIndex((e) => e.type === HabbiconSelector.SECTION_KEY_RECENT);
  }
  recentInsertIndex() {
    return this._childPresets[0]?.type === HabbiconSelector.SECTION_FAVORITES ? 1 : 0;
  }
  sameEntries(e, t) {
    return e != null && t != null && e.length === t.length && e.every((r, a) => r.habbiconId === t[a].habbiconId);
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
  resolveEntryName(e) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(e);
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
  localize(e, t) {
    let localization = this._chatInputView?.widget.localizations?.getLocalization(e, t);
    return localization != null && localization.length > 0 ? localization : t;
  }
  sortEntries(e) {
    e.sort((t, r) =>
      t.favorite !== r.favorite
        ? t.favorite
          ? -1
          : 1
        : (t.name ?? "") < (r.name ?? "")
          ? -1
          : (t.name ?? "") > (r.name ?? "")
            ? 1
            : t.habbiconId - r.habbiconId,
    );
  }
  refresh(e = null) {
    this.clearSections();
    e ??= this.normalizedQuery();
    this.setSearchState(e.length > 0);
    let t = 0;
    if (e.length > 0) {
      t = this.addSearchResultsSection(e);
      this._emptyView.visible = t === 0;
      this.updateHeight();
      return;
    }
    for (let r of this._childPresets) {
      let a = r.entries.filter((s) => e.length === 0 || s.searchName.includes(e));
      if (a.length !== 0) {
        this.addSection(new HabbiconSelectorSection(r.type, r.key, r.title, a));
        t++;
      }
    }
    this._emptyView.visible = t === 0;
    this.updateHeight();
  }
  addSearchResultsSection(e) {
    let t = this._ownedSearchEntries.filter((r) => r.searchName.includes(e));
    return t.length === 0
      ? 0
      : (this.addSection(
          new HabbiconSelectorSection(
            HabbiconSelector.SECTION_SEARCH,
            HabbiconSelector.SECTION_SEARCH,
            this.localize("habbicon.search.results", "Search results"),
            t,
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
  addSectionAt(e, habbiconSelectorSection) {
    this._sectionList.addListItemAt(this.createSectionWindow(habbiconSelectorSection), e);
  }
  createSectionWindow(habbiconSelectorSection) {
    let t = this._sectionTemplate.clone();
    t.visible = true;
    t.findChildByName("section_title").caption = habbiconSelectorSection.title;
    let childByName = t.findChildByName("habbicon_grid");
    let a = childByName.getGridItemAt(0);
    childByName.removeGridItems();
    let length = habbiconSelectorSection.entries.length;
    let o = Math.max(1, Math.ceil(length / HabbiconSelector.GRID_COLUMNS));
    for (let i = 0; i < o * HabbiconSelector.GRID_COLUMNS; i++) {
      let c = i < length ? habbiconSelectorSection.entries[i] : null;
      let f = a.clone();
      f.toolTipCaption = c?.name ?? "";
      this.addWheelListeners(f);
      let childByName2 = f.findChildByName("habbicon_icon");
      if (childByName2 != null) {
        this.addWheelListeners(childByName2);
        if (childByName2.bitmap != null) {
          childByName2.bitmap.dispose();
          childByName2.bitmap = null;
        }
        if (c != null) {
          childByName2.bitmap = this.createHabbiconBitmap(c.habbiconId, c.color);
          childByName2.visible = true;
          childByName2.invalidate();
        } else {
          childByName2.visible = false;
        }
      }
      if (c != null) {
        f.addEventListener(WindowMouseEvent.CLICK, this.onHabbiconClicked);
        f.addEventListener(WindowMouseEvent.OVER, this.onHabbiconHovered);
        f.addEventListener(WindowMouseEvent.OUT, this.onHabbiconOut);
      }
      f.mouseThreshold = c != null ? 0 : 10;
      let childByName3 = f.findChildByName("habbicon_item_bg");
      if (childByName3 != null) {
        this.addWheelListeners(childByName3);
        childByName3.color = c != null ? HabbiconSelector.SLOT_FILLED_COLOR : HabbiconSelector.SLOT_EMPTY_COLOR;
      }
      if (c != null && this.isUnseen(c.habbiconId)) {
        let unseenItemCounter = this._chatInputView.widget.windowManager.createUnseenItemCounter();
        if (unseenItemCounter != null) {
          let childByName = unseenItemCounter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
          if (childByName != null) {
            childByName.caption = "1";
          }
          unseenItemCounter.x = f.width - unseenItemCounter.width - 1;
          unseenItemCounter.y = 1;
          f.addChild(unseenItemCounter);
        }
      }
      childByName.addGridItem(f);
      this._habbiconWindows.set(f, true);
      if (c != null) {
        this._entriesByWindow.set(f, c);
      }
    }
    childByName.height = o * HabbiconSelector.SLOT_SIZE + (o - 1) * HabbiconSelector.SLOT_SPACING;
    t.height = 20 + childByName.height + 2;
    a.dispose();
    return t;
  }
  updateHeight() {
    if (this._window == null || this._sectionList == null) return;
    let e = Math.min(
      Math.max(46, Math.trunc(this._sectionList.scrollableRegion.height) + 2),
      HabbiconSelector.MENU_MAX_HEIGHT - HabbiconSelector.TOP_BAR_HEIGHT - HabbiconSelector.BOTTOM_PADDING,
    );
    this._sectionList.height = e;
    this._window.height = Math.max(
      HabbiconSelector.MENU_MIN_HEIGHT,
      HabbiconSelector.TOP_BAR_HEIGHT + e + HabbiconSelector.BOTTOM_PADDING,
    );
    this._window.invalidate();
  }
  normalizedQuery() {
    return this._searchInput?.text?.toLowerCase() ?? "";
  }
  onSelectorSearchPlaceholderDown = __name((e) => {
    this._searchInput?.focus();
  }, "onSelectorSearchPlaceholderDown");
  onSearchChanged = __name((e) => {
    this.invalidateLayout();
    this.renderIfDirty();
    this.alignToAnchor();
  }, "onSearchChanged");
  onSelectorSearchKeyDown = __name((e) => {
    if (!(e.keyCode !== Keyboard.ESCAPE || this._searchInput.text.length === 0)) {
      this.clearSearch();
    }
  }, "onSelectorSearchKeyDown");
  onSelectorSearchClearClicked = __name((e) => {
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
  onSelectorOpenHubClicked = __name((e) => {
    this._chatInputView.openHabbiconHub();
    this.hide();
  }, "onSelectorOpenHubClicked");
  onHabbiconClicked = __name((e) => {
    let t = this.resolveEntry(e.window);
    if (t != null) {
      if (this._controller != null) {
        this._controller.removeUnseenHabbicon(t.habbiconId);
        this._controller.noteHabbiconUsed(t.habbiconId);
      } else {
        if (this.addRecentHabbicon(t.habbiconId)) {
          this._recentSectionUpdateDeferred = true;
        }
      }
      this.sendTriggerHabbicon(t.habbiconId);
      if (!e.shiftKey) {
        this.hide(false);
      }
    }
  }, "onHabbiconClicked");
  sendTriggerHabbicon(e) {
    this._chatInputView.widget.handler.container.connection.send(new TriggerHabbiconMessageComposer(e));
  }
  isUnseen(e) {
    return this._controller?.isUnseenHabbicon(e) ?? false;
  }
  syncRecentHabbiconIds() {
    if (this._controller != null) {
      this._recentHabbiconIds = [...this._controller.recentHabbiconIds];
    }
  }
  addRecentHabbicon(e) {
    let index = this._recentHabbiconIds.indexOf(e);
    return e <= 0 || index === 0
      ? false
      : (index >= 0 && this._recentHabbiconIds.splice(index, 1),
        this._recentHabbiconIds.unshift(e),
        this._recentHabbiconIds.length > HabbiconSelector.RECENT_LIMIT &&
          (this._recentHabbiconIds.length = HabbiconSelector.RECENT_LIMIT),
        true);
  }
  addWheelListeners(windowModel) {
    windowModel?.addEventListener(WindowMouseEvent.WHEEL, this.onSelectorMouseWheel);
    windowModel?.addEventListener(WindowMouseEvent.WHEEL_HORIZONTAL, this.onSelectorMouseWheel);
  }
  onSelectorMouseWheel = __name((e) => {
    if (this._sectionList == null) return;
    let t = e.type === WindowMouseEvent.WHEEL_HORIZONTAL;
    if (this._sectionList.scrollWithWheel(t ? -e.delta : e.delta, t || e.shiftKey)) {
      e.stopPropagation();
    }
  }, "onSelectorMouseWheel");
  onHabbiconHovered = __name((e) => {
    let childByName = this.resolveHabbiconWindow(e.window)?.findChildByName("habbicon_item_bg");
    if (childByName != null) {
      childByName.color = HabbiconSelector.SLOT_FILLED_HOVER_COLOR;
    }
  }, "onHabbiconHovered");
  onHabbiconOut = __name((e) => {
    let t = this.resolveHabbiconWindow(e.window);
    let childByName = t?.findChildByName("habbicon_item_bg");
    if (childByName != null) {
      childByName.color = this._entriesByWindow.has(t)
        ? HabbiconSelector.SLOT_FILLED_COLOR
        : HabbiconSelector.SLOT_EMPTY_COLOR;
    }
  }, "onHabbiconOut");
  resolveEntry(windowModel) {
    let t = this.resolveHabbiconWindow(windowModel);
    return t != null ? (this._entriesByWindow.get(t) ?? null) : null;
  }
  resolveHabbiconWindow(windowModel) {
    for (; windowModel != null;) {
      if (this._habbiconWindows.has(windowModel)) return windowModel;
      windowModel = windowModel.parent;
    }
    return null;
  }
  static isWindowInTree(e, t) {
    for (; e != null;) {
      if (e === t) return true;
      e = e.parent;
    }
    return false;
  }
  setSearchState(e) {
    if (this._habbiconSearchPlaceholder != null) {
      this._habbiconSearchPlaceholder.visible = !e;
    }
    if (this._habbiconSearchClearButton != null) {
      this._habbiconSearchClearButton.visible = e;
    }
  }
  seededColor(e) {
    switch (e % 6) {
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
  createHabbiconBitmap(e, t) {
    return HabbiconAssetManager.getPreviewBitmap(e, false)?.clone() ?? new BitmapData(40, 40, false, t);
  }
};
