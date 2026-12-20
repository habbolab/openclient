var MessengerHabbiconPicker = class MessengerHabbiconPicker {
  constructor(window, controller, localization, windowManager, selectCallback) {
    this._window = window;
    this._controller = controller;
    this._localization = localization;
    this._windowManager = windowManager;
    this._selectCallback = selectCallback;
    this._window.visible = false;
    this._sectionTemplate = this.sectionList.removeListItem(
      this.sectionList.getListItemByName("habbicon_section_template"),
    );
    this.searchInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchInputChanged);
    this.searchInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchKeyDown);
    this.searchPlaceholder.addEventListener(WindowMouseEvent.DOWN, this.onSearchPlaceholderDown);
    this.searchClearButton.addEventListener(WindowMouseEvent.CLICK, this.onSearchClearClicked);
    this.openHubButton.addEventListener(WindowMouseEvent.CLICK, this.onOpenHubClicked);
    if (this._controller != null) {
      this._controller.addEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this._rdce53354f5b907);
      this._controller.addEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this._rdce53354f5b907);
      this._controller.addEventListener(
        HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
        this.onRecentHabbiconsUpdated,
      );
    }
    this.setSearchState(false);
  }
  static {
    __name(this, "MessengerHabbiconPicker");
  }
  static SECTION_FAVORITES = "favorites";
  static SECTION_KEY_RECENT = "recent";
  static SECTION_KEY_COLLECTION = "collection";
  static SECTION_SEARCH = "search";
  static MENU_MIN_HEIGHT = 94;
  static MENU_MAX_HEIGHT = 304;
  static TOP_BAR_HEIGHT = 42;
  static BOTTOM_PADDING = 6;
  _sectionTemplate;
  _sectionViews = [];
  _childPresets = [];
  _ownedSearchEntries = [];
  _ownedEntriesById = new Map();
  _sectionsDirty = true;
  _layoutDirty = true;
  _recentSectionUpdateDeferred = false;
  _renderedQuery = null;
  _disposed = false;
  show() {
    if (!this._disposed) {
      this.applyDeferredRecentSectionUpdate();
      this.renderIfDirty();
      this._window.visible = true;
      this._window.activate();
      this.focusSearch();
    }
  }
  hide(e = true) {
    if (!this._disposed) {
      this._window.visible = false;
      if (e && this._controller != null) {
        this._controller.resetUnseenHabbicons();
        this.invalidateLayout();
      }
    }
  }
  toggle() {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }
  get visible() {
    return !this._disposed && this._window.visible;
  }
  containsWindow(windowModel) {
    return !this._disposed && MessengerHabbiconPicker.isWindowInTree(windowModel, this._window);
  }
  focusSearch() {
    if (!this._disposed) {
      this.searchInput.focus();
    }
  }
  setPosition(e, t) {
    if (!this._disposed) {
      this._window.x = Math.trunc(e);
      this._window.y = Math.trunc(t);
    }
  }
  get window() {
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      if (this._controller != null) {
        this._controller.removeEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this._rdce53354f5b907);
        this._controller.removeEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this._rdce53354f5b907);
        this._controller.removeEventListener(
          HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
          this.onRecentHabbiconsUpdated,
        );
        this._controller = null;
      }
      this.searchInput.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchInputChanged);
      this.searchInput.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchKeyDown);
      this.searchPlaceholder.removeEventListener(WindowMouseEvent.DOWN, this.onSearchPlaceholderDown);
      this.searchClearButton.removeEventListener(WindowMouseEvent.CLICK, this.onSearchClearClicked);
      this.openHubButton.removeEventListener(WindowMouseEvent.CLICK, this.onOpenHubClicked);
      this.clearSections();
      if (this._sectionTemplate != null) {
        this._sectionTemplate.dispose();
        this._sectionTemplate = null;
      }
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
      this._localization = null;
      this._windowManager = null;
      this._selectCallback = null;
      this._childPresets = null;
      this._ownedSearchEntries = null;
      this._ownedEntriesById = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  _rdce53354f5b907 = __name((value) => {
    let t = TypeCast.as({ value, classType: HabbiconControllerEvent });
    if (t != null && t.habbiconId > 0 && !this._sectionsDirty && !this._layoutDirty) {
      if (this.visible) {
        this.refreshNarrowControllerUpdate();
      } else {
        this.invalidateSections();
      }
      return;
    }
    this.invalidateSections();
    if (this.visible) {
      this.renderIfDirty();
    }
  }, "_rdce53354f5b907");
  onRecentHabbiconsUpdated = __name((e) => {
    if (this.visible) {
      this._recentSectionUpdateDeferred = true;
      return;
    }
    if (!this._sectionsDirty) {
      if (this.refreshRecentSectionState()) {
        this.invalidateLayout();
      }
    }
  }, "onRecentHabbiconsUpdated");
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
        new MessengerHabbiconPickerSection(
          MessengerHabbiconPicker.SECTION_FAVORITES,
          MessengerHabbiconPicker.SECTION_FAVORITES,
          this.localize("habbicons.favourites.title", "Favorites"),
          e,
        ),
      );
    }
    if (t.length > 0) {
      this._childPresets.push(
        new MessengerHabbiconPickerSection(
          MessengerHabbiconPicker.SECTION_KEY_RECENT,
          MessengerHabbiconPicker.SECTION_KEY_RECENT,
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
        if (e.habbicons != null)
          for (let r of e.habbicons) {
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
            new MessengerHabbiconPickerSection(
              MessengerHabbiconPicker.SECTION_KEY_COLLECTION,
              MessengerHabbiconPicker.SECTION_KEY_COLLECTION + ":" + e.collectionId,
              this.resolveCollectionTitle(e),
              t,
            ),
          );
        }
      }
  }
  refreshNarrowControllerUpdate() {
    let e = this.normalizedQuery();
    let t = this._childPresets.concat();
    this.refreshSections();
    this._sectionsDirty = false;
    this._layoutDirty = false;
    this._renderedQuery = e;
    if (e.length > 0) {
      this.refreshSearchResultsSection(e);
      return;
    }
    this.renderChangedSections(t);
  }
  refreshSearchResultsSection(e) {
    let scrollV = this.sectionList.scrollV;
    this.clearSections();
    this.setSearchState(true);
    let r = this.addSearchResultsSection(e);
    this.emptyView.visible = r === 0;
    this.updateHeight();
    this.sectionList.scrollV = scrollV;
  }
  renderChangedSections(e) {
    let sectionViews = this._sectionViews;
    let map = new Map();
    let scrollV = this.sectionList.scrollV;
    if (this.sameSections(e, this._childPresets)) {
      this.emptyView.visible = this._childPresets.length === 0;
      return;
    }
    this.sectionList.removeListItems();
    this._sectionViews = [];
    for (let s of this._childPresets) {
      let sectionIndexByKey = this.findSectionIndexByKey(e, s.key);
      let d;
      if (
        sectionIndexByKey >= 0 &&
        sectionIndexByKey < sectionViews.length &&
        this.sameSection(e[sectionIndexByKey], s)
      ) {
        d = sectionViews[sectionIndexByKey];
        map.set(sectionIndexByKey, true);
      } else {
        if (sectionIndexByKey >= 0 && sectionIndexByKey < sectionViews.length) {
          sectionViews[sectionIndexByKey].dispose();
          map.set(sectionIndexByKey, true);
        }
        d = this.createSectionView(s);
      }
      this._sectionViews.push(d);
      this.sectionList.addListItem(d.window);
    }
    for (let i = 0; i < sectionViews.length; i++)
      if (map.get(i) !== true) {
        sectionViews[i].dispose();
      }
    this.emptyView.visible = this._childPresets.length === 0;
    this.updateHeight();
    this.sectionList.scrollV = scrollV;
  }
  buildRecentEntries() {
    let e = [];
    if (this._controller == null) return e;
    for (let t of this._controller.recentHabbiconIds) {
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
    let r = null;
    return t >= 0 && ((r = this._childPresets[t]), this.sameEntries(r.entries, e))
      ? false
      : e.length === 0
        ? t >= 0
          ? (this._childPresets.splice(t, 1), true)
          : false
        : t >= 0
          ? ((r.entries = e), true)
          : (this._childPresets.splice(
              this.recentInsertIndex(),
              0,
              new MessengerHabbiconPickerSection(
                MessengerHabbiconPicker.SECTION_KEY_RECENT,
                MessengerHabbiconPicker.SECTION_KEY_RECENT,
                this.localize("habbicon.recently.used", "Recently used"),
                e,
              ),
            ),
            true);
  }
  renderRecentSection() {
    let e = this.recentSectionIndex();
    let scrollV = this.sectionList.scrollV;
    if (e < 0) {
      this.removeRecentSectionView(scrollV);
      return;
    }
    if (e < this._sectionViews.length && this._sectionViews[e].key === MessengerHabbiconPicker.SECTION_KEY_RECENT) {
      this._sectionViews[e].dispose();
      this._sectionViews.splice(e, 1);
    }
    let sectionView = this.createSectionView(this._childPresets[e]);
    this._sectionViews.splice(e, 0, sectionView);
    this.sectionList.addListItemAt(sectionView.window, e);
    this.updateHeight();
    this.sectionList.scrollV = scrollV;
    this.emptyView.visible = this._childPresets.length === 0;
  }
  removeRecentSectionView(e) {
    for (let i = 0; i < this._sectionViews.length; i++) {
      let r = this._sectionViews[i];
      if (r.key === MessengerHabbiconPicker.SECTION_KEY_RECENT) {
        r.dispose();
        this._sectionViews.splice(i, 1);
        this.updateHeight();
        this.sectionList.scrollV = e;
        this.emptyView.visible = this._childPresets.length === 0;
        return;
      }
    }
  }
  recentSectionIndex() {
    return this._childPresets.findIndex((e) => e.type === MessengerHabbiconPicker.SECTION_KEY_RECENT);
  }
  recentInsertIndex() {
    let e = this._childPresets.length > 0 ? this._childPresets[0] : null;
    return e != null && e.type === MessengerHabbiconPicker.SECTION_FAVORITES ? 1 : 0;
  }
  sameEntries(e, t) {
    if (e == null || t == null || e.length !== t.length) return false;
    for (let i = 0; i < e.length; i++) if (e[i].habbiconId !== t[i].habbiconId) return false;
    return true;
  }
  sameSection(e, t) {
    return (
      e != null &&
      t != null &&
      e.type === t.type &&
      e.key === t.key &&
      e.title === t.title &&
      this.sameEntries(e.entries, t.entries)
    );
  }
  sameSections(e, t) {
    if (e == null || t == null || e.length !== t.length) return false;
    for (let i = 0; i < e.length; i++) if (!this.sameSection(e[i], t[i])) return false;
    return true;
  }
  findSectionIndexByKey(e, t) {
    return e.findIndex((r) => r.key === t);
  }
  createEntry(unknownHabboCommunicationMessagesParserHabbicons1) {
    let habbiconState = unknownHabboCommunicationMessagesParserHabbicons1.habbiconState;
    return habbiconState !== HabbiconState.OWNED && habbiconState !== HabbiconState.FAVORITED
      ? null
      : new MessengerHabbiconPickerEntry(
          unknownHabboCommunicationMessagesParserHabbicons1.habbiconId,
          this.resolveEntryName(unknownHabboCommunicationMessagesParserHabbicons1.habbiconId),
          habbiconState === HabbiconState.FAVORITED,
        );
  }
  resolveEntryName(e) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(e);
    return habbiconNameKey != null && habbiconNameKey.length > 0
      ? this.localize("habbicon_" + habbiconNameKey + "_name", habbiconNameKey)
      : "Habbicon";
  }
  resolveCollectionTitle(unknownHabboCommunicationMessagesParserHabbicons3) {
    return unknownHabboCommunicationMessagesParserHabbicons3.name == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.name.length === 0
      ? "Habbicons"
      : this.localize(
          "habbicon_collection_" + unknownHabboCommunicationMessagesParserHabbicons3.name + "_name",
          unknownHabboCommunicationMessagesParserHabbicons3.name,
        );
  }
  refresh(e) {
    let t = 0;
    this.clearSections();
    this.setSearchState(e.length > 0);
    if (e.length > 0) {
      t = this.addSearchResultsSection(e);
      this.emptyView.visible = t === 0;
      this.updateHeight();
      return;
    }
    for (let r of this._childPresets) {
      this.addSection(r.type, r.key, r.title, r.entries);
      t++;
    }
    this.emptyView.visible = t === 0;
    this.updateHeight();
  }
  addSearchResultsSection(e) {
    let t = [];
    for (let r of this._ownedSearchEntries)
      if (r.searchName.indexOf(e) >= 0) {
        t.push(r);
      }
    return t.length === 0
      ? 0
      : (this.addSection(
          MessengerHabbiconPicker.SECTION_SEARCH,
          MessengerHabbiconPicker.SECTION_SEARCH,
          this.localize("habbicon.search.results", "Search results"),
          t,
        ),
        1);
  }
  addSection(e, t, r, a) {
    let messengerHabbiconPickerSectionView = new MessengerHabbiconPickerSectionView(
      this._sectionTemplate,
      e,
      t,
      r,
      a,
      (o, d) => this.onHabbiconSelected(o, d),
      this._windowManager,
      (o) => this.isUnseenHabbicon(o),
      this.onSelectorWheel,
    );
    this._sectionViews.push(messengerHabbiconPickerSectionView);
    this.sectionList.addListItem(messengerHabbiconPickerSectionView.window);
  }
  createSectionView(messengerHabbiconPickerSection) {
    return new MessengerHabbiconPickerSectionView(
      this._sectionTemplate,
      messengerHabbiconPickerSection.type,
      messengerHabbiconPickerSection.key,
      messengerHabbiconPickerSection.title,
      messengerHabbiconPickerSection.entries,
      (t, r) => this.onHabbiconSelected(t, r),
      this._windowManager,
      (t) => this.isUnseenHabbicon(t),
      this.onSelectorWheel,
    );
  }
  clearSections() {
    for (let e of this._sectionViews) e.dispose();
    this._sectionViews.length = 0;
  }
  onHabbiconSelected(e, t) {
    if (this._controller != null) {
      this._controller.removeUnseenHabbicon(e);
    }
    if (this._selectCallback != null) {
      this._selectCallback(e, t);
    }
    if (t) {
      this.clearUnseenCounterForHabbicon(e);
    } else {
      this.hide(false);
    }
  }
  clearUnseenCounterForHabbicon(e) {
    for (let t of this._sectionViews) t.clearUnseenCounterForHabbicon(e);
  }
  isUnseenHabbicon(e) {
    return this._controller != null && this._controller.isUnseenHabbicon(e);
  }
  updateHeight() {
    if (this._window == null || this.sectionList == null) return;
    let e = Math.trunc(this.sectionList.scrollableRegion.height);
    let t = Math.max(46, e + 2);
    let r =
      MessengerHabbiconPicker.MENU_MAX_HEIGHT -
      MessengerHabbiconPicker.TOP_BAR_HEIGHT -
      MessengerHabbiconPicker.BOTTOM_PADDING;
    t = Math.min(t, r);
    this.sectionList.height = t;
    this._window.height = Math.max(
      MessengerHabbiconPicker.MENU_MIN_HEIGHT,
      MessengerHabbiconPicker.TOP_BAR_HEIGHT + t + MessengerHabbiconPicker.BOTTOM_PADDING,
    );
    this._window.invalidate();
  }
  normalizedQuery() {
    let text = this.searchInput.text;
    return text != null ? text.toLowerCase() : "";
  }
  onSearchInputChanged = __name((e) => {
    this.invalidateLayout();
    this.renderIfDirty();
  }, "onSearchInputChanged");
  onSearchKeyDown = __name((e) => {
    if (e.keyCode === Keyboard.ESCAPE && this.searchInput.text.length > 0) {
      this.clearSearch();
    }
  }, "onSearchKeyDown");
  onSearchPlaceholderDown = __name((e) => {
    this.searchInput.focus();
  }, "onSearchPlaceholderDown");
  onSearchClearClicked = __name((e) => {
    this.clearSearch();
  }, "onSearchClearClicked");
  onOpenHubClicked = __name((e) => {
    this._controller?.openHabbiconHub();
    this.hide(false);
  }, "onOpenHubClicked");
  onSelectorWheel = __name((e) => {
    if (this.sectionList == null) return;
    let t = e.type === WindowMouseEvent.WHEEL_HORIZONTAL ? -e.delta : e.delta;
    if (this.sectionList.scrollWithWheel(t, e.type === WindowMouseEvent.WHEEL_HORIZONTAL || e.shiftKey)) {
      e.stopPropagation();
    }
  }, "onSelectorWheel");
  clearSearch() {
    this.searchInput.text = "";
    this.invalidateLayout();
    this.renderIfDirty();
  }
  setSearchState(e) {
    this.searchPlaceholder.visible = !e;
    this.searchClearButton.visible = e;
  }
  localize(e, t) {
    let r = this._localization != null ? this._localization.getLocalization(e, t) : t;
    return r != null && r.length > 0 ? r : t;
  }
  sortEntries(e) {
    e.sort((t, r) =>
      t.favorite !== r.favorite
        ? t.favorite
          ? -1
          : 1
        : t.name < r.name
          ? -1
          : t.name > r.name
            ? 1
            : (t.habbiconId - r.habbiconId) | 0,
    );
  }
  static isWindowInTree(e, t) {
    for (; e != null;) {
      if (e === t) return true;
      e = e.parent;
    }
    return false;
  }
  get sectionList() {
    return this._window.findChildByName("habbicon_section_list");
  }
  get searchInput() {
    return this._window.findChildByName("habbicon_search_input");
  }
  get searchPlaceholder() {
    return this._window.findChildByName("habbicon_search_placeholder");
  }
  get searchClearButton() {
    return this._window.findChildByName("habbicon_search_clear_button");
  }
  get openHubButton() {
    return this._window.findChildByName("habbicon_open_hub_button");
  }
  get emptyView() {
    return this._window.findChildByName("empty_view");
  }
};
