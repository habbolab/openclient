var BadgesView = class BadgesView {
  constructor(e, t, r) {
    this._model = e;
    this._windowManager = t;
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
  isStandaloneBadgeRarity(e) {
    return this._model?.isStandaloneBadgeRarity(e) ?? false;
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
  updateAll(e) {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    this._model?.forceSelection();
    let t = e ?? this.getSearchTerm();
    this.updateFilterOptions();
    this.updateListViews(t);
    this.updateActionView();
  }
  updateActionView() {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    let e = this._view.findChildByName("wearBadge_button");
    if (e == null) return;
    let t = this._model?.getSelectedBadge() ?? null;
    if (t == null) {
      e.caption = "${inventory.badges.wearbadge}";
      e.disable();
      this.clearSelectedBadgeDetails();
      this.setBadgeImageVisible(false);
      return;
    }
    e.caption = t.isInUse ? "${inventory.badges.clearbadge}" : "${inventory.badges.wearbadge}";
    this.updateSelectedBadgeDetails(t);
    let a = this._view.findChildByName("badge_image")?.widget;
    if (a != null) {
      a.badgeId = t.badgeId;
    }
    this.setBadgeImageVisible(true);
    if (
      (this._model?.getBadges(BadgesModel.BADGES_ACTIVE) ?? []).length >= (this._model?.getMaxActiveCount() ?? 0) &&
      !t.isInUse
    ) {
      e.disable();
    } else {
      e.enable();
    }
  }
  init() {
    this._view = this._model?.controller.view?.getView(InventoryCategory.BADGES) ?? null;
    if (this._view == null) return;
    this._view.procedure = (o, d) => this.windowEventProc(o, d);
    this._view.visible = false;
    let e = this._view.findChildByName("wearBadge_button");
    e?.addEventListener(WindowMouseEvent.CLICK, (o) => this.onWearBadgeClick(o));
    let t = this._view.findChildByName("inactive_items");
    let r = this._view.findChildByName("item_grid_pages");
    if (t != null) {
      this._grid = new BadgeGridView(this, t, r);
    }
    this._activeItems = this._view.findChildByName("active_items");
    let a = this._view.findChildByName("filter");
    let s = this._view.findChildByName("clear_filter_button");
    if (a != null) {
      a.caption = "";
    }
    if (s != null) {
      s.visible = false;
    }
    this.updateFilterOptions();
    this._isInitialized = true;
    BadgesView.GRID_UPDATE_DELAY_MS;
    BadgesView.GRID_ITEMS_PER_UPDATE;
  }
  updateListViews(e) {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    this._activeItems?.removeGridItems();
    this._grid?.setFilter(this._selectedBadgeTypeFilter, this._selectedBadgeRarityFilter, e);
    this._grid?.setItems(this._model?.getBadges(BadgesModel.BADGES_INACTIVE) ?? []);
    let t = this._model?.getBadges(BadgesModel.BADGES_ACTIVE) ?? [];
    if (this._activeItems != null)
      for (let r of t) {
        let a = r.window;
        if (a != null) {
          this._activeItems.addGridItem(a);
        }
      }
  }
  setBadgeName(e) {
    if (this._view == null || this._view.disposed) return;
    let t = this._view.findChildByName("badgeName");
    if (t != null) {
      t.text = e ?? "";
    }
  }
  clearSelectedBadgeDetails() {
    this.setBadgeName(null);
    this.setTextDetail("badgeDescription", null, false);
    this.setBadgeRarityDetail(BadgeRarity.COMMON, false);
    this.setTextDetail("badgeOwnerCount", null, false);
  }
  updateSelectedBadgeDetails(e) {
    this.setBadgeName(e.badgeName);
    this.setTextDetail("badgeDescription", e.badgeDescription, e.badgeDescription != null && e.badgeDescription !== "");
    this.setBadgeRarityDetail(e.badgeRarityId, true);
    this.setTextDetail(
      "badgeOwnerCount",
      this._model?.controller.localization?.getLocalizationWithParams(
        "badge.owner_count",
        "",
        "count",
        BadgeLeaderboardUtil.formatOwnerCount(e.ownerCount),
      ) ?? "",
      BadgeLeaderboardUtil.shouldShowOwnerCount(e.ownerCount),
    );
  }
  setBadgeImageVisible(e) {
    let t = this._view?.findChildByName("badge_image");
    if (t != null) {
      t.visible = e;
    }
  }
  setTextDetail(e, t, r, a = -1) {
    if (this._view == null || this._view.disposed) return;
    let s = this._view.findChildByName(e);
    if (s != null) {
      s.visible = r;
      s.text = "";
      if (r) {
        if (a >= 0) {
          s.textColor = a;
        }
        s.text = t ?? "";
      }
    }
  }
  setBadgeRarityDetail(e, t) {
    if (this._view == null || this._view.disposed) return;
    let r = this._view.findChildByName("badgeRarityTag");
    let a = this._view.findChildByName("badgeRarityBorder");
    let s = this._view.findChildByName("badgeRarity");
    if (!(r == null || a == null || s == null)) {
      r.visible = t;
      a.visible = t;
      a.text = "";
      s.visible = t;
      s.text = "";
      if (t) {
        s.textColor = 16777215;
        s.text =
          this._model?.controller.localization?.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this.getBadgeRarityText(e),
          ) ?? "";
        a.text = s.text;
        r.color = BadgeRarity.getWhiteBackgroundTagColor(e, this._model?.isUncommonBadgeRarityEnabled() ?? false);
      }
    }
  }
  getBadgeRarityText(e) {
    let t = BadgeRarity.getLabelLocalizationKey(e, this._model?.isUncommonBadgeRarityEnabled() ?? false);
    return this._model?.controller.localization?.getLocalization(t, t) ?? t;
  }
  updateFilterOptions() {
    let e = this._view?.findChildByName("filter.options");
    if (e == null) return;
    let t = [
      this.getBadgeFilterLabel(BadgesView.FILTER_ALL),
      this.getBadgeFilterLabel(BadgesView.FILTER_NORMAL_BADGES),
      this.getBadgeFilterLabel(BadgesView.FILTER_ACHIEVEMENTS),
    ];
    this._ignoreBadgeFilterEvents = true;
    try {
      e.populate(t);
      e.selection = this._selectedBadgeTypeFilter;
    } finally {
      this._ignoreBadgeFilterEvents = false;
    }
    this.updateRarityFilterOptions();
  }
  updateRarityFilterOptions() {
    let e = this._view?.findChildByName("filter.rarity");
    if (e == null) return;
    this._badgeRarityFilterIds = this.getAvailableBadgeRarityFilterIds();
    if (!this._badgeRarityFilterIds.includes(this._selectedBadgeRarityFilter)) {
      this._selectedBadgeRarityFilter = BadgesView.RARITY_FILTER_ALL;
    }
    if (!this.isBadgeRarityFilterEnabled()) {
      this._selectedBadgeRarityFilter = BadgesView.RARITY_FILTER_ALL;
    }
    let t = this._badgeRarityFilterIds.map((r) => this.getBadgeRarityFilterLabel(r));
    this._ignoreBadgeRarityFilterEvents = true;
    try {
      e.populate(t);
      e.selection = Math.max(0, this._badgeRarityFilterIds.indexOf(this._selectedBadgeRarityFilter));
    } finally {
      this._ignoreBadgeRarityFilterEvents = false;
    }
    if (this.isBadgeRarityFilterEnabled()) {
      e.enable();
    } else {
      e.disable();
    }
  }
  windowEventProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "clear_filter_button" && this._view != null) {
        let r = this._view.findChildByName("filter");
        if (r != null) {
          r.caption = "";
        }
        t.visible = false;
        this.updateAll(null);
      }
      return;
    }
    if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && t.name === "filter" && this._view != null) {
      let r = e;
      let a = this._view.findChildByName("clear_filter_button");
      if (a != null) {
        a.visible = t.caption.length > 0;
      }
      if (r.keyCode === 27) {
        t.caption = "";
        if (a != null) {
          a.visible = false;
        }
        this.updateAll(null);
      } else {
        if (r.keyCode === 13) {
          this.updateAll(t.caption);
        }
      }
      return;
    }
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED)
      switch (t.name) {
        case "filter.options": {
          if (this._ignoreBadgeFilterEvents) break;
          let r = this.getSelectedBadgeFilter(t);
          if (r !== this._selectedBadgeTypeFilter) {
            this._selectedBadgeTypeFilter = r;
            this.updateAll(null);
          }
          break;
        }
        case "filter.rarity": {
          if (this._ignoreBadgeRarityFilterEvents) break;
          let r = this.getSelectedBadgeRarityFilter(t);
          if (r !== this._selectedBadgeRarityFilter) {
            this._selectedBadgeRarityFilter = r;
            this.updateAll(null);
          }
          break;
        }
      }
  }
  onWearBadgeClick(e) {
    let t = this._model?.getSelectedBadge() ?? null;
    if (t != null) {
      this._model?.toggleBadgeWearing(t.badgeId);
    }
  }
  getSelectedBadgeFilter(e) {
    if (e == null) return BadgesView.FILTER_ALL;
    let t = e.selection;
    if (t < BadgesView.FILTER_ALL || t > BadgesView.FILTER_ACHIEVEMENTS) {
      t = BadgesView.FILTER_ALL;
    }
    return t;
  }
  getBadgeFilterLabel(e) {
    switch (e) {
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
    let e = this._model?.getAvailableRareBadgeRarityIds() ?? [];
    if (this._model?.hasCommonBadgeRarityGroup()) {
      e.unshift(BadgesView.RARITY_FILTER_COMMON);
    }
    e.unshift(BadgesView.RARITY_FILTER_ALL);
    return e;
  }
  getSelectedBadgeRarityFilter(e) {
    if (e == null || this._badgeRarityFilterIds.length === 0) return BadgesView.RARITY_FILTER_ALL;
    let t = e.selection;
    if (t < 0 || t >= this._badgeRarityFilterIds.length) {
      t = 0;
    }
    return this._badgeRarityFilterIds[t] ?? BadgesView.RARITY_FILTER_ALL;
  }
  isBadgeRarityFilterEnabled() {
    return this._badgeRarityFilterIds.length > 2;
  }
  getBadgeRarityFilterLabel(e) {
    if (e === BadgesView.RARITY_FILTER_ALL)
      return this._model?.controller.localization?.getLocalization("inventory.badges.filter.rarity.all") ?? "";
    if (e === BadgesView.RARITY_FILTER_COMMON)
      return this._model?.controller.localization?.getLocalization("inventory.badges.filter.rarity.common") ?? "";
    let t = BadgeRarity.getLocalizationKey(e, this._model?.isUncommonBadgeRarityEnabled() ?? false);
    return t.length > 0 ? (this._model?.controller.localization?.getLocalization(t, t) ?? t) : "";
  }
  getSearchTerm() {
    return this._view == null || this._view.disposed ? "" : (this._view.findChildByName("filter")?.caption ?? "");
  }
};
