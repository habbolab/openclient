var BadgesModel = class BadgesModel {
  constructor(e, t, r, a) {
    this._controller = e;
    this._windowManager = t;
    this._communication = r;
    this._assets = a;
    this._view = new BadgesView(this, this._windowManager, this._assets);
    this.initBadgeWindowAsset();
  }
  static {
    __name(this, "BadgesModel");
  }
  static BADGES_ALL = -1;
  static BADGES_INACTIVE = 0;
  static BADGES_ACTIVE = 1;
  static MAX_ACTIVE_BADGE_COUNT = 5;
  _view;
  _badges = [];
  _activeBadges = [];
  _activatedBadges = new HabboMap();
  _availableRareBadgeRarityIds = [];
  _hasCommonBadgeRarityGroup = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    return this._controller;
  }
  dispose() {
    if (!this._disposed) {
      Badge._badgeItemTemplate?.dispose();
      Badge._badgeItemTemplate = null;
      this._disposed = true;
      this._controller = null;
      this._windowManager = null;
      for (let e of this._badges) e.dispose();
      this._badges = [];
      this._activeBadges = [];
      this._activatedBadges?.dispose();
      this._activatedBadges = null;
      this._view?.dispose();
      this._view = null;
      this._assets = null;
      this._communication = null;
    }
  }
  requestInitialization() {
    this._communication?.connection.send(new GetBadgesComposer());
  }
  getMaxActiveCount() {
    return BadgesModel.MAX_ACTIVE_BADGE_COUNT;
  }
  updateView() {
    this._view?.updateAll(null);
  }
  updateActionView() {
    this._view?.updateActionView();
  }
  updateBadgeList(e) {
    this.initBadges(e);
  }
  initBadges(e) {
    this.resetBadges();
    this._badges = [];
    this._activeBadges = [];
    this._activatedBadges = new HabboMap();
    for (let t of e.getKeys()) {
      let r = e.getValue(t) ?? null;
      if (r == null) continue;
      if (r.badgeId > 0) {
        this._activatedBadges.add(t, r.badgeId);
      }
      let a = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, r.badgeId) ?? false;
      let s = this.controller.localization?.getBadgeName(t) ?? t;
      let o = this.controller.localization?.getBadgeDesc(t) ?? "";
      let d = new Badge(this, t, s, o, a, r.ownerCount, r.badgeRarityId);
      if (a) {
        this._badges.unshift(d);
      } else {
        this._badges.push(d);
      }
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  updateBadgeData(e, t) {
    if (e != null) {
      this.updateBadge(e.badgeCode, t, e.badgeId, e.ownerCount, e.badgeRarityId);
    }
  }
  updateBadge(e, t, r = 0, a = 0, s = BadgeRarity.COMMON) {
    if (r > 0 && !this._activatedBadges?.hasKey(e)) {
      this._activatedBadges?.add(e, r);
    }
    let o = this.getBadge(e);
    if (o != null) {
      o.updateMetadata(a, s);
      if (o.isInUse !== t) {
        if (t) {
          this.startWearingBadge(o);
        } else {
          this.stopWearingBadge(o);
        }
      }
      this.refreshAvailableRareBadgeRarityIds();
      return;
    }
    let d = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, r) ?? false;
    let c = this.controller.localization?.getBadgeName(e) ?? e;
    let f = this.controller.localization?.getBadgeDesc(e) ?? "";
    let l = new Badge(this, e, c, f, d, a, s);
    if (d) {
      this._badges.unshift(l);
    } else {
      this._badges.push(l);
    }
    if (t) {
      this.startWearingBadge(l);
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  removeBadge(e) {
    let t = this._badges.findIndex((r) => r.badgeId === e);
    if (t >= 0) {
      let r = this._badges[t];
      this._badges.splice(t, 1);
      this.stopWearingBadge(r);
      this.refreshAvailableRareBadgeRarityIds();
      this.updateView();
    }
  }
  toggleBadgeWearing(e) {
    let t = this.getBadge(e);
    if (t != null) {
      if (t.isInUse) {
        this.stopWearingBadge(t);
      } else {
        this.startWearingBadge(t);
      }
      this.saveBadgeSelection();
    }
  }
  saveBadgeSelection() {
    let e = new SetActivatedBadgesComposer();
    for (let t of this.getBadges(BadgesModel.BADGES_ACTIVE)) e.addActivatedBadge(t.badgeId);
    this._communication?.connection.send(e);
  }
  setBadgeSelected(e) {
    for (let t of this._badges) t.isSelected = t.badgeId === e;
    this.updateActionView();
  }
  forceSelection() {
    let e = this.getSelectedBadge();
    if (e != null) return;
    let t = this.getBadges(BadgesModel.BADGES_INACTIVE);
    if (t.length > 0) {
      e = t[0];
      this.setBadgeSelected(e.badgeId);
      return;
    }
    let r = this.getBadges(BadgesModel.BADGES_ACTIVE);
    if (r.length > 0) {
      e = r[0];
      this.setBadgeSelected(e.badgeId);
    }
  }
  getSelectedBadge(e = BadgesModel.BADGES_ALL) {
    return this.getBadges(e).find((t) => t.isSelected) ?? null;
  }
  getBadges(e = BadgesModel.BADGES_ALL) {
    switch (e) {
      case BadgesModel.BADGES_ALL:
        return this._badges;
      case BadgesModel.BADGES_INACTIVE:
        return this._badges.filter((t) => !t.isInUse);
      case BadgesModel.BADGES_ACTIVE:
        return this._activeBadges;
      default:
        console.warn("Unexpected filter. Returning an empty array to maintain backward compatibility");
        return [];
    }
  }
  getActiveItemInIndex(e) {
    return this.getItemInIndex(e, BadgesModel.BADGES_ACTIVE);
  }
  getInactiveItemInIndex(e) {
    return this.getItemInIndex(e, BadgesModel.BADGES_INACTIVE);
  }
  getItemInIndex(e, t = BadgesModel.BADGES_ALL) {
    let r = this.getBadges(t);
    return e < 0 || e >= r.length ? null : (r[e] ?? null);
  }
  getWindowContainer() {
    return this._view?.getWindowContainer() ?? null;
  }
  getAvailableRareBadgeRarityIds() {
    return this._availableRareBadgeRarityIds.concat();
  }
  hasCommonBadgeRarityGroup() {
    return this._hasCommonBadgeRarityGroup;
  }
  isUncommonBadgeRarityEnabled() {
    return this._controller?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  isStandaloneBadgeRarity(e) {
    return BadgeRarity.isStandaloneTier(e, this.isUncommonBadgeRarityEnabled());
  }
  closingInventoryView() {
    if (this._view?.isVisible) {
      this.resetUnseenItems();
    }
  }
  categorySwitch(e) {
    if (e === InventoryCategory.BADGES && this._controller?.isVisible) {
      this._controller.events.dispatchEvent?.(
        new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BADGES),
      );
    }
  }
  subCategorySwitch(e) {}
  resetUnseenItems() {
    if (this._controller?.isMainViewActive) {
      this._controller.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.BADGE);
      for (let e of this._badges) e.isUnseen = false;
      this.updateView();
      this._controller.updateUnseenItemCounts();
    }
  }
  selectItemById(e) {
    this.setBadgeSelected(e);
  }
  removeSelections() {
    for (let e of this._badges) e.isSelected = false;
  }
  initBadgeWindowAsset() {
    let t = this._assets?.getAssetByName("inventory_thumb_xml");
    if (Badge._badgeItemTemplate == null && t?.content != null) {
      Badge._badgeItemTemplate = this._windowManager?.buildFromXML(t.content);
    }
  }
  startWearingBadge(e) {
    this._activeBadges.push(e);
    e.isInUse = true;
  }
  stopWearingBadge(e) {
    let t = this._activeBadges.indexOf(e);
    if (t >= 0) {
      this._activeBadges.splice(t, 1);
      e.isInUse = false;
    }
  }
  resetBadges() {
    this._activatedBadges?.dispose();
    this._activatedBadges = null;
    for (let e of this._badges) e.dispose();
    this._badges = [];
    this._activeBadges = [];
    this._availableRareBadgeRarityIds = [];
    this._hasCommonBadgeRarityGroup = false;
  }
  getBadge(e) {
    return this._badges.find((t) => t.badgeId === e) ?? null;
  }
  refreshAvailableRareBadgeRarityIds() {
    this._availableRareBadgeRarityIds = [];
    this._hasCommonBadgeRarityGroup = false;
    let e = [];
    for (let t of this._badges)
      if (t != null) {
        if (!this.isStandaloneBadgeRarity(t.badgeRarityId)) {
          this._hasCommonBadgeRarityGroup = true;
          continue;
        }
        if (!e[t.badgeRarityId]) {
          e[t.badgeRarityId] = true;
          this._availableRareBadgeRarityIds.push(t.badgeRarityId);
        }
      }
    this._availableRareBadgeRarityIds.sort((t, r) => t - r);
  }
};
