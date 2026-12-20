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
  hide(resetUnseen = true) {
    if (!this._disposed) {
      this._window.visible = false;
      if (resetUnseen && this._controller != null) {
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
  setPosition(x, y) {
    if (!this._disposed) {
      this._window.x = Math.trunc(x);
      this._window.y = Math.trunc(y);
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
    let controllerEvent = TypeCast.as({ value, classType: HabbiconControllerEvent });
    if (controllerEvent != null && controllerEvent.habbiconId > 0 && !this._sectionsDirty && !this._layoutDirty) {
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
  onRecentHabbiconsUpdated = __name((event) => {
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
    for (let ownedHabbicon of this._controller.ownedHabbicons) {
      let entry = this.createEntry(ownedHabbicon);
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
        new MessengerHabbiconPickerSection(
          MessengerHabbiconPicker.SECTION_FAVORITES,
          MessengerHabbiconPicker.SECTION_FAVORITES,
          this.localize("habbicons.favourites.title", "Favorites"),
          favoriteEntries,
        ),
      );
    }
    if (recentEntries.length > 0) {
      this._childPresets.push(
        new MessengerHabbiconPickerSection(
          MessengerHabbiconPicker.SECTION_KEY_RECENT,
          MessengerHabbiconPicker.SECTION_KEY_RECENT,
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
        if (collection.habbicons != null)
          for (let r of collection.habbicons) {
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
            new MessengerHabbiconPickerSection(
              MessengerHabbiconPicker.SECTION_KEY_COLLECTION,
              MessengerHabbiconPicker.SECTION_KEY_COLLECTION + ":" + collection.collectionId,
              this.resolveCollectionTitle(collection),
              entries,
            ),
          );
        }
      }
  }
  refreshNarrowControllerUpdate() {
    let query = this.normalizedQuery();
    let previousPresets = this._childPresets.concat();
    this.refreshSections();
    this._sectionsDirty = false;
    this._layoutDirty = false;
    this._renderedQuery = query;
    if (query.length > 0) {
      this.refreshSearchResultsSection(query);
      return;
    }
    this.renderChangedSections(previousPresets);
  }
  refreshSearchResultsSection(query) {
    let scrollV = this.sectionList.scrollV;
    this.clearSections();
    this.setSearchState(true);
    let resultCount = this.addSearchResultsSection(query);
    this.emptyView.visible = resultCount === 0;
    this.updateHeight();
    this.sectionList.scrollV = scrollV;
  }
  renderChangedSections(previousPresets) {
    let sectionViews = this._sectionViews;
    let map = new Map();
    let scrollV = this.sectionList.scrollV;
    if (this.sameSections(previousPresets, this._childPresets)) {
      this.emptyView.visible = this._childPresets.length === 0;
      return;
    }
    this.sectionList.removeListItems();
    this._sectionViews = [];
    for (let preset of this._childPresets) {
      let sectionIndexByKey = this.findSectionIndexByKey(previousPresets, preset.key);
      let sectionView;
      if (
        sectionIndexByKey >= 0 &&
        sectionIndexByKey < sectionViews.length &&
        this.sameSection(previousPresets[sectionIndexByKey], preset)
      ) {
        sectionView = sectionViews[sectionIndexByKey];
        map.set(sectionIndexByKey, true);
      } else {
        if (sectionIndexByKey >= 0 && sectionIndexByKey < sectionViews.length) {
          sectionViews[sectionIndexByKey].dispose();
          map.set(sectionIndexByKey, true);
        }
        sectionView = this.createSectionView(preset);
      }
      this._sectionViews.push(sectionView);
      this.sectionList.addListItem(sectionView.window);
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
    let entries = [];
    if (this._controller == null) return entries;
    for (let habbiconId of this._controller.recentHabbiconIds) {
      let entry = this._ownedEntriesById.get(habbiconId);
      if (entry != null) {
        entries.push(entry);
      }
    }
    return entries;
  }
  refreshRecentSectionState() {
    let entries = this.buildRecentEntries();
    let index = this.recentSectionIndex();
    let section = null;
    return index >= 0 && ((section = this._childPresets[index]), this.sameEntries(section.entries, entries))
      ? false
      : entries.length === 0
        ? index >= 0
          ? (this._childPresets.splice(index, 1), true)
          : false
        : index >= 0
          ? ((section.entries = entries), true)
          : (this._childPresets.splice(
              this.recentInsertIndex(),
              0,
              new MessengerHabbiconPickerSection(
                MessengerHabbiconPicker.SECTION_KEY_RECENT,
                MessengerHabbiconPicker.SECTION_KEY_RECENT,
                this.localize("habbicon.recently.used", "Recently used"),
                entries,
              ),
            ),
            true);
  }
  renderRecentSection() {
    let index = this.recentSectionIndex();
    let scrollV = this.sectionList.scrollV;
    if (index < 0) {
      this.removeRecentSectionView(scrollV);
      return;
    }
    if (
      index < this._sectionViews.length &&
      this._sectionViews[index].key === MessengerHabbiconPicker.SECTION_KEY_RECENT
    ) {
      this._sectionViews[index].dispose();
      this._sectionViews.splice(index, 1);
    }
    let sectionView = this.createSectionView(this._childPresets[index]);
    this._sectionViews.splice(index, 0, sectionView);
    this.sectionList.addListItemAt(sectionView.window, index);
    this.updateHeight();
    this.sectionList.scrollV = scrollV;
    this.emptyView.visible = this._childPresets.length === 0;
  }
  removeRecentSectionView(scrollV) {
    for (let i = 0; i < this._sectionViews.length; i++) {
      let sectionView = this._sectionViews[i];
      if (sectionView.key === MessengerHabbiconPicker.SECTION_KEY_RECENT) {
        sectionView.dispose();
        this._sectionViews.splice(i, 1);
        this.updateHeight();
        this.sectionList.scrollV = scrollV;
        this.emptyView.visible = this._childPresets.length === 0;
        return;
      }
    }
  }
  recentSectionIndex() {
    return this._childPresets.findIndex((section) => section.type === MessengerHabbiconPicker.SECTION_KEY_RECENT);
  }
  recentInsertIndex() {
    let firstPreset = this._childPresets.length > 0 ? this._childPresets[0] : null;
    return firstPreset != null && firstPreset.type === MessengerHabbiconPicker.SECTION_FAVORITES ? 1 : 0;
  }
  sameEntries(entries, otherEntries) {
    if (entries == null || otherEntries == null || entries.length !== otherEntries.length) return false;
    for (let i = 0; i < entries.length; i++) if (entries[i].habbiconId !== otherEntries[i].habbiconId) return false;
    return true;
  }
  sameSection(section, otherSection) {
    return (
      section != null &&
      otherSection != null &&
      section.type === otherSection.type &&
      section.key === otherSection.key &&
      section.title === otherSection.title &&
      this.sameEntries(section.entries, otherSection.entries)
    );
  }
  sameSections(sections, otherSections) {
    if (sections == null || otherSections == null || sections.length !== otherSections.length) return false;
    for (let i = 0; i < sections.length; i++) if (!this.sameSection(sections[i], otherSections[i])) return false;
    return true;
  }
  findSectionIndexByKey(sections, key) {
    return sections.findIndex((section) => section.key === key);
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
  resolveEntryName(habbiconId) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(habbiconId);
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
  refresh(query) {
    let sectionCount = 0;
    this.clearSections();
    this.setSearchState(query.length > 0);
    if (query.length > 0) {
      sectionCount = this.addSearchResultsSection(query);
      this.emptyView.visible = sectionCount === 0;
      this.updateHeight();
      return;
    }
    for (let preset of this._childPresets) {
      this.addSection(preset.type, preset.key, preset.title, preset.entries);
      sectionCount++;
    }
    this.emptyView.visible = sectionCount === 0;
    this.updateHeight();
  }
  addSearchResultsSection(query) {
    let matches = [];
    for (let entry of this._ownedSearchEntries)
      if (entry.searchName.indexOf(query) >= 0) {
        matches.push(entry);
      }
    return matches.length === 0
      ? 0
      : (this.addSection(
          MessengerHabbiconPicker.SECTION_SEARCH,
          MessengerHabbiconPicker.SECTION_SEARCH,
          this.localize("habbicon.search.results", "Search results"),
          matches,
        ),
        1);
  }
  addSection(type, key, title, entries) {
    let messengerHabbiconPickerSectionView = new MessengerHabbiconPickerSectionView(
      this._sectionTemplate,
      type,
      key,
      title,
      entries,
      (habbiconId, shiftKey) => this.onHabbiconSelected(habbiconId, shiftKey),
      this._windowManager,
      (habbiconId) => this.isUnseenHabbicon(habbiconId),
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
      (habbiconId, shiftKey) => this.onHabbiconSelected(habbiconId, shiftKey),
      this._windowManager,
      (habbiconId) => this.isUnseenHabbicon(habbiconId),
      this.onSelectorWheel,
    );
  }
  clearSections() {
    for (let sectionView of this._sectionViews) sectionView.dispose();
    this._sectionViews.length = 0;
  }
  onHabbiconSelected(habbiconId, shiftKey) {
    if (this._controller != null) {
      this._controller.removeUnseenHabbicon(habbiconId);
    }
    if (this._selectCallback != null) {
      this._selectCallback(habbiconId, shiftKey);
    }
    if (shiftKey) {
      this.clearUnseenCounterForHabbicon(habbiconId);
    } else {
      this.hide(false);
    }
  }
  clearUnseenCounterForHabbicon(habbiconId) {
    for (let sectionView of this._sectionViews) sectionView.clearUnseenCounterForHabbicon(habbiconId);
  }
  isUnseenHabbicon(habbiconId) {
    return this._controller != null && this._controller.isUnseenHabbicon(habbiconId);
  }
  updateHeight() {
    if (this._window == null || this.sectionList == null) return;
    let scrollableHeight = Math.trunc(this.sectionList.scrollableRegion.height);
    let listHeight = Math.max(46, scrollableHeight + 2);
    let maxListHeight =
      MessengerHabbiconPicker.MENU_MAX_HEIGHT -
      MessengerHabbiconPicker.TOP_BAR_HEIGHT -
      MessengerHabbiconPicker.BOTTOM_PADDING;
    listHeight = Math.min(listHeight, maxListHeight);
    this.sectionList.height = listHeight;
    this._window.height = Math.max(
      MessengerHabbiconPicker.MENU_MIN_HEIGHT,
      MessengerHabbiconPicker.TOP_BAR_HEIGHT + listHeight + MessengerHabbiconPicker.BOTTOM_PADDING,
    );
    this._window.invalidate();
  }
  normalizedQuery() {
    let text = this.searchInput.text;
    return text != null ? text.toLowerCase() : "";
  }
  onSearchInputChanged = __name((event) => {
    this.invalidateLayout();
    this.renderIfDirty();
  }, "onSearchInputChanged");
  onSearchKeyDown = __name((event) => {
    if (event.keyCode === Keyboard.ESCAPE && this.searchInput.text.length > 0) {
      this.clearSearch();
    }
  }, "onSearchKeyDown");
  onSearchPlaceholderDown = __name((event) => {
    this.searchInput.focus();
  }, "onSearchPlaceholderDown");
  onSearchClearClicked = __name((event) => {
    this.clearSearch();
  }, "onSearchClearClicked");
  onOpenHubClicked = __name((event) => {
    this._controller?.openHabbiconHub();
    this.hide(false);
  }, "onOpenHubClicked");
  onSelectorWheel = __name((event) => {
    if (this.sectionList == null) return;
    let delta = event.type === WindowMouseEvent.WHEEL_HORIZONTAL ? -event.delta : event.delta;
    if (this.sectionList.scrollWithWheel(delta, event.type === WindowMouseEvent.WHEEL_HORIZONTAL || event.shiftKey)) {
      event.stopPropagation();
    }
  }, "onSelectorWheel");
  clearSearch() {
    this.searchInput.text = "";
    this.invalidateLayout();
    this.renderIfDirty();
  }
  setSearchState(searching) {
    this.searchPlaceholder.visible = !searching;
    this.searchClearButton.visible = searching;
  }
  localize(key, fallback) {
    let text = this._localization != null ? this._localization.getLocalization(key, fallback) : fallback;
    return text != null && text.length > 0 ? text : fallback;
  }
  sortEntries(entries) {
    entries.sort((entry, otherEntry) =>
      entry.favorite !== otherEntry.favorite
        ? entry.favorite
          ? -1
          : 1
        : entry.name < otherEntry.name
          ? -1
          : entry.name > otherEntry.name
            ? 1
            : (entry.habbiconId - otherEntry.habbiconId) | 0,
    );
  }
  static isWindowInTree(windowModel, root) {
    for (; windowModel != null;) {
      if (windowModel === root) return true;
      windowModel = windowModel.parent;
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
