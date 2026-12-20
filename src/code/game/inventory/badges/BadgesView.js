var BadgesView = class BadgesView {
  constructor(model, windowManager, assetLibraryCollection) {
    this._model = model;
    this._windowManager = windowManager;
  }
  static {
    __name(this, "BadgesView");
  }
  static GRID_UPDATE_DELAY_MS = 100;
  static GRID_ITEMS_PER_UPDATE = 25;
  static FILTER_ALL = 0;
  static FILTER_NORMAL_BADGES = 1;
  static FILTER_ACHIEVEMENTS = 2;
  static RARITY_FILTER_ALL = -1;
  static RARITY_FILTER_COMMON = -2;
  _view = null;
  _activeItems = null;
  _disposed = false;
  _isInitialized = false;
  _grid = null;
  _selectedBadgeTypeFilter = BadgesView.FILTER_ALL;
  _ignoreBadgeFilterEvents = false;
  _selectedBadgeRarityFilter = BadgesView.RARITY_FILTER_ALL;
  _badgeRarityFilterIds = [BadgesView.RARITY_FILTER_ALL];
  _ignoreBadgeRarityFilterEvents = false;
  get disposed() {
    return this._disposed;
  }
  get isVisible() {
    return this._view != null && this._view.parent != null && this._view.visible;
  }
  isStandaloneBadgeRarity(badgeRarityId) {
    return this._model?.isStandaloneBadgeRarity(badgeRarityId) ?? false;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._windowManager = null;
      this._model = null;
      this._grid?.dispose();
      this._grid = null;
      this._activeItems = null;
      this._view?.dispose();
      this._view = null;
    }
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view == null || this._view.disposed ? null : this._view;
  }
  updateAll(newSearchTerm) {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    this._model?.forceSelection();
    let searchTerm = newSearchTerm ?? this.getSearchTerm();
    this.updateFilterOptions();
    this.updateListViews(searchTerm);
    this.updateActionView();
  }
  updateActionView() {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    let wearBadgeButton = this._view.findChildByName("wearBadge_button");
    if (wearBadgeButton == null) return;
    let selectedBadge = this._model?.getSelectedBadge() ?? null;
    if (selectedBadge == null) {
      wearBadgeButton.caption = "${inventory.badges.wearbadge}";
      wearBadgeButton.disable();
      this.clearSelectedBadgeDetails();
      this.setBadgeImageVisible(false);
      return;
    }
    wearBadgeButton.caption = selectedBadge.isInUse
      ? "${inventory.badges.clearbadge}"
      : "${inventory.badges.wearbadge}";
    this.updateSelectedBadgeDetails(selectedBadge);
    let widget = this._view.findChildByName("badge_image")?.widget;
    if (widget != null) {
      widget.badgeId = selectedBadge.badgeId;
    }
    this.setBadgeImageVisible(true);
    if (
      (this._model?.getBadges(BadgesModel.BADGES_ACTIVE) ?? []).length >= (this._model?.getMaxActiveCount() ?? 0) &&
      !selectedBadge.isInUse
    ) {
      wearBadgeButton.disable();
    } else {
      wearBadgeButton.enable();
    }
  }
  init() {
    this._view = this._model?.controller.view?.getView(InventoryCategory.BADGES) ?? null;
    if (this._view == null) return;
    this._view.procedure = (windowEvent, windowModel) => this.windowEventProc(windowEvent, windowModel);
    this._view.visible = false;
    let wearBadgeButton = this._view.findChildByName("wearBadge_button");
    wearBadgeButton?.addEventListener(WindowMouseEvent.CLICK, (event) => this.onWearBadgeClick(event));
    let inactiveItems = this._view.findChildByName("inactive_items");
    let itemGridPages = this._view.findChildByName("item_grid_pages");
    if (inactiveItems != null) {
      this._grid = new BadgeGridView(this, inactiveItems, itemGridPages);
    }
    this._activeItems = this._view.findChildByName("active_items");
    let filterField = this._view.findChildByName("filter");
    let clearFilterButton = this._view.findChildByName("clear_filter_button");
    if (filterField != null) {
      filterField.caption = "";
    }
    if (clearFilterButton != null) {
      clearFilterButton.visible = false;
    }
    this.updateFilterOptions();
    this._isInitialized = true;
    BadgesView.GRID_UPDATE_DELAY_MS;
    BadgesView.GRID_ITEMS_PER_UPDATE;
  }
  updateListViews(searchTerm) {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    this._activeItems?.removeGridItems();
    this._grid?.setFilter(this._selectedBadgeTypeFilter, this._selectedBadgeRarityFilter, searchTerm);
    this._grid?.setItems(this._model?.getBadges(BadgesModel.BADGES_INACTIVE) ?? []);
    let badges = this._model?.getBadges(BadgesModel.BADGES_ACTIVE) ?? [];
    if (this._activeItems != null)
      for (let badge of badges) {
        let window = badge.window;
        if (window != null) {
          this._activeItems.addGridItem(window);
        }
      }
  }
  setBadgeName(name) {
    if (this._view == null || this._view.disposed) return;
    let badgeName = this._view.findChildByName("badgeName");
    if (badgeName != null) {
      badgeName.text = name ?? "";
    }
  }
  clearSelectedBadgeDetails() {
    this.setBadgeName(null);
    this.setTextDetail("badgeDescription", null, false);
    this.setBadgeRarityDetail(BadgeRarity.COMMON, false);
    this.setTextDetail("badgeOwnerCount", null, false);
  }
  updateSelectedBadgeDetails(badge) {
    this.setBadgeName(badge.badgeName);
    this.setTextDetail(
      "badgeDescription",
      badge.badgeDescription,
      badge.badgeDescription != null && badge.badgeDescription !== "",
    );
    this.setBadgeRarityDetail(badge.badgeRarityId, true);
    this.setTextDetail(
      "badgeOwnerCount",
      this._model?.controller.localization?.getLocalizationWithParams(
        "badge.owner_count",
        "",
        "count",
        BadgeLeaderboardUtil.formatOwnerCount(badge.ownerCount),
      ) ?? "",
      BadgeLeaderboardUtil.shouldShowOwnerCount(badge.ownerCount),
    );
  }
  setBadgeImageVisible(visible) {
    let badgeImage = this._view?.findChildByName("badge_image");
    if (badgeImage != null) {
      badgeImage.visible = visible;
    }
  }
  setTextDetail(childName, text, visible, textColor = -1) {
    if (this._view == null || this._view.disposed) return;
    let textElement = this._view.findChildByName(childName);
    if (textElement != null) {
      textElement.visible = visible;
      textElement.text = "";
      if (visible) {
        if (textColor >= 0) {
          textElement.textColor = textColor;
        }
        textElement.text = text ?? "";
      }
    }
  }
  setBadgeRarityDetail(badgeRarityId, visible) {
    if (this._view == null || this._view.disposed) return;
    let badgeRarityTag = this._view.findChildByName("badgeRarityTag");
    let badgeRarityBorder = this._view.findChildByName("badgeRarityBorder");
    let badgeRarity = this._view.findChildByName("badgeRarity");
    if (!(badgeRarityTag == null || badgeRarityBorder == null || badgeRarity == null)) {
      badgeRarityTag.visible = visible;
      badgeRarityBorder.visible = visible;
      badgeRarityBorder.text = "";
      badgeRarity.visible = visible;
      badgeRarity.text = "";
      if (visible) {
        badgeRarity.textColor = 16777215;
        badgeRarity.text =
          this._model?.controller.localization?.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this.getBadgeRarityText(badgeRarityId),
          ) ?? "";
        badgeRarityBorder.text = badgeRarity.text;
        badgeRarityTag.color = BadgeRarity.getWhiteBackgroundTagColor(
          badgeRarityId,
          this._model?.isUncommonBadgeRarityEnabled() ?? false,
        );
      }
    }
  }
  getBadgeRarityText(badgeRarityId) {
    let labelLocalizationKey = BadgeRarity.getLabelLocalizationKey(
      badgeRarityId,
      this._model?.isUncommonBadgeRarityEnabled() ?? false,
    );
    return (
      this._model?.controller.localization?.getLocalization(labelLocalizationKey, labelLocalizationKey) ??
      labelLocalizationKey
    );
  }
  updateFilterOptions() {
    let filterOptions = this._view?.findChildByName("filter.options");
    if (filterOptions == null) return;
    let labels = [
      this.getBadgeFilterLabel(BadgesView.FILTER_ALL),
      this.getBadgeFilterLabel(BadgesView.FILTER_NORMAL_BADGES),
      this.getBadgeFilterLabel(BadgesView.FILTER_ACHIEVEMENTS),
    ];
    this._ignoreBadgeFilterEvents = true;
    try {
      filterOptions.populate(labels);
      filterOptions.selection = this._selectedBadgeTypeFilter;
    } finally {
      this._ignoreBadgeFilterEvents = false;
    }
    this.updateRarityFilterOptions();
  }
  updateRarityFilterOptions() {
    let filterRarity = this._view?.findChildByName("filter.rarity");
    if (filterRarity == null) return;
    this._badgeRarityFilterIds = this.getAvailableBadgeRarityFilterIds();
    if (!this._badgeRarityFilterIds.includes(this._selectedBadgeRarityFilter)) {
      this._selectedBadgeRarityFilter = BadgesView.RARITY_FILTER_ALL;
    }
    if (!this.isBadgeRarityFilterEnabled()) {
      this._selectedBadgeRarityFilter = BadgesView.RARITY_FILTER_ALL;
    }
    let labels = this._badgeRarityFilterIds.map((rarityFilterId) => this.getBadgeRarityFilterLabel(rarityFilterId));
    this._ignoreBadgeRarityFilterEvents = true;
    try {
      filterRarity.populate(labels);
      filterRarity.selection = Math.max(0, this._badgeRarityFilterIds.indexOf(this._selectedBadgeRarityFilter));
    } finally {
      this._ignoreBadgeRarityFilterEvents = false;
    }
    if (this.isBadgeRarityFilterEnabled()) {
      filterRarity.enable();
    } else {
      filterRarity.disable();
    }
  }
  windowEventProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "clear_filter_button" && this._view != null) {
        let filter = this._view.findChildByName("filter");
        if (filter != null) {
          filter.caption = "";
        }
        windowModel.visible = false;
        this.updateAll(null);
      }
      return;
    }
    if (
      windowEvent.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP &&
      windowModel.name === "filter" &&
      this._view != null
    ) {
      let keyEvent = windowEvent;
      let clearFilterButton = this._view.findChildByName("clear_filter_button");
      if (clearFilterButton != null) {
        clearFilterButton.visible = windowModel.caption.length > 0;
      }
      if (keyEvent.keyCode === 27) {
        windowModel.caption = "";
        if (clearFilterButton != null) {
          clearFilterButton.visible = false;
        }
        this.updateAll(null);
      } else {
        if (keyEvent.keyCode === 13) {
          this.updateAll(windowModel.caption);
        }
      }
      return;
    }
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED)
      switch (windowModel.name) {
        case "filter.options": {
          if (this._ignoreBadgeFilterEvents) break;
          let selectedBadgeFilter = this.getSelectedBadgeFilter(windowModel);
          if (selectedBadgeFilter !== this._selectedBadgeTypeFilter) {
            this._selectedBadgeTypeFilter = selectedBadgeFilter;
            this.updateAll(null);
          }
          break;
        }
        case "filter.rarity": {
          if (this._ignoreBadgeRarityFilterEvents) break;
          let selectedBadgeRarityFilter = this.getSelectedBadgeRarityFilter(windowModel);
          if (selectedBadgeRarityFilter !== this._selectedBadgeRarityFilter) {
            this._selectedBadgeRarityFilter = selectedBadgeRarityFilter;
            this.updateAll(null);
          }
          break;
        }
      }
  }
  onWearBadgeClick(windowEvent) {
    let selectedBadge = this._model?.getSelectedBadge() ?? null;
    if (selectedBadge != null) {
      this._model?.toggleBadgeWearing(selectedBadge.badgeId);
    }
  }
  getSelectedBadgeFilter(filterWindow) {
    if (filterWindow == null) return BadgesView.FILTER_ALL;
    let selection = filterWindow.selection;
    if (selection < BadgesView.FILTER_ALL || selection > BadgesView.FILTER_ACHIEVEMENTS) {
      selection = BadgesView.FILTER_ALL;
    }
    return selection;
  }
  getBadgeFilterLabel(filter) {
    switch (filter) {
      case BadgesView.FILTER_ALL:
        return this._model?.controller.localization?.getLocalization("inventory.badges.filter.all") ?? "";
      case BadgesView.FILTER_NORMAL_BADGES:
        return this._model?.controller.localization?.getLocalization("inventory.badges.filter.normal_badges") ?? "";
      case BadgesView.FILTER_ACHIEVEMENTS:
        return this._model?.controller.localization?.getLocalization("inventory.badges.filter.achievements") ?? "";
      default:
        return "";
    }
  }
  getAvailableBadgeRarityFilterIds() {
    let availableRareBadgeRarityIds = this._model?.getAvailableRareBadgeRarityIds() ?? [];
    if (this._model?.hasCommonBadgeRarityGroup()) {
      availableRareBadgeRarityIds.unshift(BadgesView.RARITY_FILTER_COMMON);
    }
    availableRareBadgeRarityIds.unshift(BadgesView.RARITY_FILTER_ALL);
    return availableRareBadgeRarityIds;
  }
  getSelectedBadgeRarityFilter(filterWindow) {
    if (filterWindow == null || this._badgeRarityFilterIds.length === 0) return BadgesView.RARITY_FILTER_ALL;
    let selection = filterWindow.selection;
    if (selection < 0 || selection >= this._badgeRarityFilterIds.length) {
      selection = 0;
    }
    return this._badgeRarityFilterIds[selection] ?? BadgesView.RARITY_FILTER_ALL;
  }
  isBadgeRarityFilterEnabled() {
    return this._badgeRarityFilterIds.length > 2;
  }
  getBadgeRarityFilterLabel(rarityFilterId) {
    if (rarityFilterId === BadgesView.RARITY_FILTER_ALL)
      return this._model?.controller.localization?.getLocalization("inventory.badges.filter.rarity.all") ?? "";
    if (rarityFilterId === BadgesView.RARITY_FILTER_COMMON)
      return this._model?.controller.localization?.getLocalization("inventory.badges.filter.rarity.common") ?? "";
    let localizationKey = BadgeRarity.getLocalizationKey(
      rarityFilterId,
      this._model?.isUncommonBadgeRarityEnabled() ?? false,
    );
    return localizationKey.length > 0
      ? (this._model?.controller.localization?.getLocalization(localizationKey, localizationKey) ?? localizationKey)
      : "";
  }
  getSearchTerm() {
    return this._view == null || this._view.disposed ? "" : (this._view.findChildByName("filter")?.caption ?? "");
  }
};
