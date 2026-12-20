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
      for (let badge of this._badges) badge.dispose();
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
  updateBadgeList(badgeMap) {
    this.initBadges(badgeMap);
  }
  initBadges(map) {
    this.resetBadges();
    this._badges = [];
    this._activeBadges = [];
    this._activatedBadges = new HabboMap();
    for (let badgeCode of map.getKeys()) {
      let value = map.getValue(badgeCode) ?? null;
      if (value == null) continue;
      if (value.badgeId > 0) {
        this._activatedBadges.add(badgeCode, value.badgeId);
      }
      let isUnseen = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, value.badgeId) ?? false;
      let badgeName = this.controller.localization?.getBadgeName(badgeCode) ?? badgeCode;
      let badgeDesc = this.controller.localization?.getBadgeDesc(badgeCode) ?? "";
      let badge = new Badge(this, badgeCode, badgeName, badgeDesc, isUnseen, value.ownerCount, value.badgeRarityId);
      if (isUnseen) {
        this._badges.unshift(badge);
      } else {
        this._badges.push(badge);
      }
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  updateBadgeData(badgeInventoryData, inUse) {
    if (badgeInventoryData != null) {
      this.updateBadge(
        badgeInventoryData.badgeCode,
        inUse,
        badgeInventoryData.badgeId,
        badgeInventoryData.ownerCount,
        badgeInventoryData.badgeRarityId,
      );
    }
  }
  updateBadge(badgeCode, inUse, numericBadgeId = 0, ownerCount = 0, badgeRarityId = BadgeRarity.COMMON) {
    if (numericBadgeId > 0 && !this._activatedBadges?.hasKey(badgeCode)) {
      this._activatedBadges?.add(badgeCode, numericBadgeId);
    }
    let badge = this.getBadge(badgeCode);
    if (badge != null) {
      badge.updateMetadata(ownerCount, badgeRarityId);
      if (badge.isInUse !== inUse) {
        if (inUse) {
          this.startWearingBadge(badge);
        } else {
          this.stopWearingBadge(badge);
        }
      }
      this.refreshAvailableRareBadgeRarityIds();
      return;
    }
    let isUnseen = this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BADGE, numericBadgeId) ?? false;
    let badgeName = this.controller.localization?.getBadgeName(badgeCode) ?? badgeCode;
    let badgeDesc = this.controller.localization?.getBadgeDesc(badgeCode) ?? "";
    let newBadge = new Badge(this, badgeCode, badgeName, badgeDesc, isUnseen, ownerCount, badgeRarityId);
    if (isUnseen) {
      this._badges.unshift(newBadge);
    } else {
      this._badges.push(newBadge);
    }
    if (inUse) {
      this.startWearingBadge(newBadge);
    }
    this.refreshAvailableRareBadgeRarityIds();
  }
  removeBadge(badgeId) {
    let index = this._badges.findIndex((badge) => badge.badgeId === badgeId);
    if (index >= 0) {
      let badge = this._badges[index];
      this._badges.splice(index, 1);
      this.stopWearingBadge(badge);
      this.refreshAvailableRareBadgeRarityIds();
      this.updateView();
    }
  }
  toggleBadgeWearing(badgeId) {
    let badge = this.getBadge(badgeId);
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
    for (let badge of this.getBadges(BadgesModel.BADGES_ACTIVE))
      setActivatedBadgesComposer.addActivatedBadge(badge.badgeId);
    this._communication?.connection.send(setActivatedBadgesComposer);
  }
  setBadgeSelected(badgeId) {
    for (let badge of this._badges) badge.isSelected = badge.badgeId === badgeId;
    this.updateActionView();
  }
  forceSelection() {
    let selectedBadge = this.getSelectedBadge();
    if (selectedBadge != null) return;
    let badges = this.getBadges(BadgesModel.BADGES_INACTIVE);
    if (badges.length > 0) {
      selectedBadge = badges[0];
      this.setBadgeSelected(selectedBadge.badgeId);
      return;
    }
    let activeBadges = this.getBadges(BadgesModel.BADGES_ACTIVE);
    if (activeBadges.length > 0) {
      selectedBadge = activeBadges[0];
      this.setBadgeSelected(selectedBadge.badgeId);
    }
  }
  getSelectedBadge(filter = BadgesModel.BADGES_ALL) {
    return this.getBadges(filter).find((badge) => badge.isSelected) ?? null;
  }
  getBadges(filter = BadgesModel.BADGES_ALL) {
    switch (filter) {
      case BadgesModel.BADGES_ALL:
        return this._badges;
      case BadgesModel.BADGES_INACTIVE:
        return this._badges.filter((badge) => !badge.isInUse);
      case BadgesModel.BADGES_ACTIVE:
        return this._activeBadges;
      default:
        console.warn("Unexpected filter. Returning an empty array to maintain backward compatibility");
        return [];
    }
  }
  getActiveItemInIndex(index) {
    return this.getItemInIndex(index, BadgesModel.BADGES_ACTIVE);
  }
  getInactiveItemInIndex(index) {
    return this.getItemInIndex(index, BadgesModel.BADGES_INACTIVE);
  }
  getItemInIndex(index, filter = BadgesModel.BADGES_ALL) {
    let badges = this.getBadges(filter);
    return index < 0 || index >= badges.length ? null : (badges[index] ?? null);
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
  isStandaloneBadgeRarity(badgeRarityId) {
    return BadgeRarity.isStandaloneTier(badgeRarityId, this.isUncommonBadgeRarityEnabled());
  }
  closingInventoryView() {
    if (this._view?.isVisible) {
      this.resetUnseenItems();
    }
  }
  categorySwitch(categoryId) {
    if (categoryId === InventoryCategory.BADGES && this._controller?.isVisible) {
      this._controller.events.dispatchEvent?.(
        new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BADGES),
      );
    }
  }
  subCategorySwitch(subCategoryId) {}
  resetUnseenItems() {
    if (this._controller?.isMainViewActive) {
      this._controller.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.BADGE);
      for (let badge of this._badges) badge.isUnseen = false;
      this.updateView();
      this._controller.updateUnseenItemCounts();
    }
  }
  selectItemById(badgeId) {
    this.setBadgeSelected(badgeId);
  }
  removeSelections() {
    for (let badge of this._badges) badge.isSelected = false;
  }
  initBadgeWindowAsset() {
    let inventoryThumbXml = this._assets?.getAssetByName("inventory_thumb_xml");
    if (Badge._badgeItemTemplate == null && inventoryThumbXml?.content != null) {
      Badge._badgeItemTemplate = this._windowManager?.buildFromXML(inventoryThumbXml.content);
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
    for (let badge of this._badges) badge.dispose();
    this._badges = [];
    this._activeBadges = [];
    this._availableRareBadgeRarityIds = [];
    this._hasCommonBadgeRarityGroup = false;
  }
  getBadge(badgeId) {
    return this._badges.find((badge) => badge.badgeId === badgeId) ?? null;
  }
  refreshAvailableRareBadgeRarityIds() {
    this._availableRareBadgeRarityIds = [];
    this._hasCommonBadgeRarityGroup = false;
    let seenRarityIds = [];
    for (let badge of this._badges)
      if (badge != null) {
        if (!this.isStandaloneBadgeRarity(badge.badgeRarityId)) {
          this._hasCommonBadgeRarityGroup = true;
          continue;
        }
        if (!seenRarityIds[badge.badgeRarityId]) {
          seenRarityIds[badge.badgeRarityId] = true;
          this._availableRareBadgeRarityIds.push(badge.badgeRarityId);
        }
      }
    this._availableRareBadgeRarityIds.sort((first, second) => first - second);
  }
};
