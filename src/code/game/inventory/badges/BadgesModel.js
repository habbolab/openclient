var BadgesModel = class BadgesModel {
  constructor(controller, windowManager, communication, assets) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._communication = communication;
    this._assets = assets;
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
  initBadges(map) {
    this.resetBadges();
    this._badges = [];
    this._activeBadges = [];
    this._activatedBadges = new HabboMap();
    for (let t of map.getKeys()) {
      let value = map.getValue(t) ?? null;
      if (value == null) continue;
      if (value.badgeId > 0) {
        this._activatedBadges.add(t, value.badgeId);
      }
      let a = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, value.badgeId) ?? false;
      let badgeName = this.controller.localization?.getBadgeName(t) ?? t;
      let badgeDesc = this.controller.localization?.getBadgeDesc(t) ?? "";
      let badge = new Badge(this, t, badgeName, badgeDesc, a, value.ownerCount, value.badgeRarityId);
      if (a) {
        this._badges.unshift(badge);
      } else {
        this._badges.push(badge);
      }
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  updateBadgeData(badgeInventoryData, t) {
    if (badgeInventoryData != null) {
      this.updateBadge(
        badgeInventoryData.badgeCode,
        t,
        badgeInventoryData.badgeId,
        badgeInventoryData.ownerCount,
        badgeInventoryData.badgeRarityId,
      );
    }
  }
  updateBadge(e, t, r = 0, a = 0, s = BadgeRarity.COMMON) {
    if (r > 0 && !this._activatedBadges?.hasKey(e)) {
      this._activatedBadges?.add(e, r);
    }
    let badge = this.getBadge(e);
    if (badge != null) {
      badge.updateMetadata(a, s);
      if (badge.isInUse !== t) {
        if (t) {
          this.startWearingBadge(badge);
        } else {
          this.stopWearingBadge(badge);
        }
      }
      this.refreshAvailableRareBadgeRarityIds();
      return;
    }
    let d = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, r) ?? false;
    let badgeName = this.controller.localization?.getBadgeName(e) ?? e;
    let badgeDesc = this.controller.localization?.getBadgeDesc(e) ?? "";
    let badge2 = new Badge(this, e, badgeName, badgeDesc, d, a, s);
    if (d) {
      this._badges.unshift(badge2);
    } else {
      this._badges.push(badge2);
    }
    if (t) {
      this.startWearingBadge(badge2);
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  removeBadge(e) {
    let index = this._badges.findIndex((r) => r.badgeId === e);
    if (index >= 0) {
      let r = this._badges[index];
      this._badges.splice(index, 1);
      this.stopWearingBadge(r);
      this.refreshAvailableRareBadgeRarityIds();
      this.updateView();
    }
  }
  toggleBadgeWearing(e) {
    let badge = this.getBadge(e);
    if (badge != null) {
      if (badge.isInUse) {
        this.stopWearingBadge(badge);
      } else {
        this.startWearingBadge(badge);
      }
      this.saveBadgeSelection();
    }
  }
  saveBadgeSelection() {
    let setActivatedBadgesComposer = new SetActivatedBadgesComposer();
    for (let t of this.getBadges(BadgesModel.BADGES_ACTIVE)) setActivatedBadgesComposer.addActivatedBadge(t.badgeId);
    this._communication?.connection.send(setActivatedBadgesComposer);
  }
  setBadgeSelected(e) {
    for (let t of this._badges) t.isSelected = t.badgeId === e;
    this.updateActionView();
  }
  forceSelection() {
    let e = this.getSelectedBadge();
    if (e != null) return;
    let badges = this.getBadges(BadgesModel.BADGES_INACTIVE);
    if (badges.length > 0) {
      e = badges[0];
      this.setBadgeSelected(e.badgeId);
      return;
    }
    let badges2 = this.getBadges(BadgesModel.BADGES_ACTIVE);
    if (badges2.length > 0) {
      e = badges2[0];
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
    let badges = this.getBadges(t);
    return e < 0 || e >= badges.length ? null : (badges[e] ?? null);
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
    let assetByName = this._assets?.getAssetByName("inventory_thumb_xml");
    if (Badge._badgeItemTemplate == null && assetByName?.content != null) {
      Badge._badgeItemTemplate = this._windowManager?.buildFromXML(assetByName.content);
    }
  }
  startWearingBadge(badge) {
    this._activeBadges.push(badge);
    badge.isInUse = true;
  }
  stopWearingBadge(badge) {
    let index = this._activeBadges.indexOf(badge);
    if (index >= 0) {
      this._activeBadges.splice(index, 1);
      badge.isInUse = false;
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
