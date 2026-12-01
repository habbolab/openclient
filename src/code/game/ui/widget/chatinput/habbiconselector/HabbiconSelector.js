var HabbiconSelector = class HabbiconSelector {
  constructor(e, t, r) {
    this._chatInputView = e;
    this._anchor = t;
    this._selectorParentContainer = r;
    this._controller = e.widget.roomUi?.habbiconController ?? null;
    let a = e.widget.assets;
    this._window = e.widget.windowManager.buildFromXML(a.getAssetByName("habbiconselector_menu_xml").content);
    this._window.visible = false;
    this._selectorParentContainer.addChild(this._window);
    this._habbiconSectionList = this._window.findChildByName("habbicon_section_list");
    this._sectionTemplate = this._habbiconSectionList.removeListItem(
      this._habbiconSectionList.getListItemByName("habbicon_section_template"),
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
    this._controller?.addEventListener(
      HabbiconControllerEvent.OWNED_HABBICONS_UPDATED,
      this.onSelectorControllerDataUpdated,
    );
    this._controller?.addEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this.onSelectorControllerDataUpdated);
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
  _habbiconSectionList;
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
      this.onSelectorControllerDataUpdated,
    );
    this._controller?.removeEventListener(
      HabbiconControllerEvent.SHOP_DATA_UPDATED,
      this.onSelectorControllerDataUpdated,
    );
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
    this._habbiconSectionList = null;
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
  containsWindow(e) {
    return HabbiconSelector.isWindowInTree(e, this._window);
  }
  focusSearch() {
    this._searchInput?.focus();
  }
  alignToAnchor() {
    if (!this._window?.visible || this._anchor == null || this._window.parent == null) return;
    let e = new FlashRectangle();
    this._anchor.getGlobalRectangle(e);
    let t = this._window.parent;
    t.x = e.x;
    t.y = e.bottom - HabbiconSelector.CHAT_BAR_POPUP_OFFSET - this._window.height;
    let r = new FlashPoint();
    t.getGlobalPosition(r);
    if (r.x < HabbiconSelector.SCREEN_LEFT_BORDER) {
      t.x += HabbiconSelector.SCREEN_LEFT_BORDER - r.x;
    }
    if (t.y < 0) {
      t.y = 0;
    }
  }
  onSelectorControllerDataUpdated = __name((e) => {
    this.invalidateSections();
    if (this.visible) {
      this.renderIfDirty();
      this.alignToAnchor();
    }
  }, "onSelectorControllerDataUpdated");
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
      let a = this.createEntry(r);
      if (a != null) {
        this._ownedEntriesById.set(a.habbiconId, a);
        this._ownedSearchEntries.push(a);
        if (a.favorite) {
          e.push(a);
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
    let r = this._habbiconSectionList.scrollV;
    if (e >= 0 && e < this._habbiconSectionList.numListItems) {
      this._habbiconSectionList.removeListItemAt(e)?.dispose();
    }
    if (t >= 0) {
      this.addSectionAt(t, this._childPresets[t]);
    }
    this._emptyView.visible = this._childPresets.length === 0;
    this.updateHeight();
    this._habbiconSectionList.scrollV = r;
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
  createEntry(e) {
    return e == null || (e.habbiconState !== HabbiconState.OWNED && e.habbiconState !== HabbiconState.FAVOURITED)
      ? null
      : new HabbiconSelectorEntry(
          e.habbiconId,
          this.resolveEntryName(e.habbiconId),
          this.seededColor((e.habbiconId * 37) | 0),
          e.habbiconState === HabbiconState.FAVOURITED,
        );
  }
  resolveEntryName(e) {
    let t = HabbiconAssetManager.getHabbiconNameKey(e);
    return t != null && t.length > 0 ? this.localize(`habbicon_${t}_name`, t) : "Habbicon";
  }
  resolveCollectionTitle(e) {
    return e?.name != null && e.name.length > 0
      ? this.localize(`habbicon_collection_${e.name}_name`, e.name)
      : "Habbicons";
  }
  localize(e, t) {
    let r = this._chatInputView?.widget.localizations?.getLocalization(e, t);
    return r != null && r.length > 0 ? r : t;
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
    if (this._habbiconSectionList != null)
      for (
        this._entriesByWindow = new Map(), this._habbiconWindows = new Map();
        this._habbiconSectionList.numListItems > 0;
      )
        this._habbiconSectionList.removeListItemAt(0)?.dispose();
  }
  addSection(e) {
    this._habbiconSectionList.addListItem(this.createSectionWindow(e));
  }
  addSectionAt(e, t) {
    this._habbiconSectionList.addListItemAt(this.createSectionWindow(t), e);
  }
  createSectionWindow(e) {
    let t = this._sectionTemplate.clone();
    t.visible = true;
    t.findChildByName("section_title").caption = e.title;
    let r = t.findChildByName("habbicon_grid");
    let a = r.getGridItemAt(0);
    r.removeGridItems();
    let s = e.entries.length;
    let o = Math.max(1, Math.ceil(s / HabbiconSelector.GRID_COLUMNS));
    for (let d = 0; d < o * HabbiconSelector.GRID_COLUMNS; d++) {
      let c = d < s ? e.entries[d] : null;
      let f = a.clone();
      f.toolTipCaption = c?.name ?? "";
      this.addWheelListeners(f);
      let l = f.findChildByName("habbicon_icon");
      if (l != null) {
        this.addWheelListeners(l);
        if (l.bitmap != null) {
          l.bitmap.dispose();
          l.bitmap = null;
        }
        if (c != null) {
          l.bitmap = this.createHabbiconBitmap(c.habbiconId, c.color);
          l.visible = true;
          l.invalidate();
        } else {
          l.visible = false;
        }
      }
      if (c != null) {
        f.addEventListener(WindowMouseEvent.CLICK, this.onHabbiconClicked);
        f.addEventListener(WindowMouseEvent.OVER, this.onHabbiconHovered);
        f.addEventListener(WindowMouseEvent.OUT, this.onHabbiconOut);
      }
      f.mouseThreshold = c != null ? 0 : 10;
      let b = f.findChildByName("habbicon_item_bg");
      if (b != null) {
        this.addWheelListeners(b);
        b.color = c != null ? HabbiconSelector.SLOT_FILLED_COLOR : HabbiconSelector.SLOT_EMPTY_COLOR;
      }
      if (c != null && this.isUnseen(c.habbiconId)) {
        let _ = this._chatInputView.widget.windowManager.createUnseenItemCounter();
        if (_ != null) {
          let u = _.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
          if (u != null) {
            u.caption = "1";
          }
          _.x = f.width - _.width - 1;
          _.y = 1;
          f.addChild(_);
        }
      }
      r.addGridItem(f);
      this._habbiconWindows.set(f, true);
      if (c != null) {
        this._entriesByWindow.set(f, c);
      }
    }
    r.height = o * HabbiconSelector.SLOT_SIZE + (o - 1) * HabbiconSelector.SLOT_SPACING;
    t.height = 20 + r.height + 2;
    a.dispose();
    return t;
  }
  updateHeight() {
    if (this._window == null || this._habbiconSectionList == null) return;
    let e = Math.min(
      Math.max(46, Math.trunc(this._habbiconSectionList.scrollableRegion.height) + 2),
      HabbiconSelector.MENU_MAX_HEIGHT - HabbiconSelector.TOP_BAR_HEIGHT - HabbiconSelector.BOTTOM_PADDING,
    );
    this._habbiconSectionList.height = e;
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
    let t = this._recentHabbiconIds.indexOf(e);
    return e <= 0 || t === 0
      ? false
      : (t >= 0 && this._recentHabbiconIds.splice(t, 1),
        this._recentHabbiconIds.unshift(e),
        this._recentHabbiconIds.length > HabbiconSelector.RECENT_LIMIT &&
          (this._recentHabbiconIds.length = HabbiconSelector.RECENT_LIMIT),
        true);
  }
  addWheelListeners(e) {
    e?.addEventListener(WindowMouseEvent.WHEEL, this.onSelectorMouseWheel);
    e?.addEventListener(WindowMouseEvent.WHEEL_HORIZONTAL, this.onSelectorMouseWheel);
  }
  onSelectorMouseWheel = __name((e) => {
    if (this._habbiconSectionList == null) return;
    let t = e.type === WindowMouseEvent.WHEEL_HORIZONTAL;
    if (this._habbiconSectionList.scrollWithWheel(t ? -e.delta : e.delta, t || e.shiftKey)) {
      e.stopPropagation();
    }
  }, "onSelectorMouseWheel");
  onHabbiconHovered = __name((e) => {
    let r = this.resolveHabbiconWindow(e.window)?.findChildByName("habbicon_item_bg");
    if (r != null) {
      r.color = HabbiconSelector.SLOT_FILLED_HOVER_COLOR;
    }
  }, "onHabbiconHovered");
  onHabbiconOut = __name((e) => {
    let t = this.resolveHabbiconWindow(e.window);
    let r = t?.findChildByName("habbicon_item_bg");
    if (r != null) {
      r.color = this._entriesByWindow.has(t) ? HabbiconSelector.SLOT_FILLED_COLOR : HabbiconSelector.SLOT_EMPTY_COLOR;
    }
  }, "onHabbiconOut");
  resolveEntry(e) {
    let t = this.resolveHabbiconWindow(e);
    return t != null ? (this._entriesByWindow.get(t) ?? null) : null;
  }
  resolveHabbiconWindow(e) {
    for (; e != null;) {
      if (this._habbiconWindows.has(e)) return e;
      e = e.parent;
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
