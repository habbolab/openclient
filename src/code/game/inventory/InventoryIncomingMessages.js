var inventoryIncomingMessagesDefineProperty = Object.defineProperty;
var inventoryIncomingMessagesSetName = __name(
  (i, value) => inventoryIncomingMessagesDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
var creditGroupItemTypeIdKey = "credit_groupitem_type_id";
var InventoryIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(inventory) {
    this._inventory = inventory;
    this._com = this._inventory.communication;
    this._com?.addHabboConnectionMessageEvent(new FurniListEvent(this.onFurniList));
    this._com?.addHabboConnectionMessageEvent(new FurniListAddOrUpdateEvent(this.onFurnitureAddOrUpdate));
    this._com?.addHabboConnectionMessageEvent(new FurniListRemoveEvent(this.onFurniListRemove));
    this._com?.addHabboConnectionMessageEvent(new FurniListRemoveMultipleEvent(this.onFurniListRemoveMultiple));
    this._com?.addHabboConnectionMessageEvent(new FurniListInvalidateEvent(this.onFurniListInvalidate));
    this._com?.addHabboConnectionMessageEvent(new PostItPlacedEvent(this.onPostItPlaced));
    this._com?.addHabboConnectionMessageEvent(new AvatarEffectsMessageEvent(this.onAvatarEffects));
    this._com?.addHabboConnectionMessageEvent(new AvatarEffectActivatedMessageEvent(this.onAvatarEffectActivated));
    this._com?.addHabboConnectionMessageEvent(new AvatarEffectAddedMessageEvent(this.onAvatarEffectAdded));
    this._com?.addHabboConnectionMessageEvent(new AvatarEffectExpiredMessageEvent(this.onAvatarEffectExpired));
    this._com?.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.onClubStatus));
    this._com?.addHabboConnectionMessageEvent(new BadgesEvent(this.onBadges));
    this._com?.addHabboConnectionMessageEvent(new HabboUserBadgesMessageEvent(this.onUserBadges));
    this._com?.addHabboConnectionMessageEvent(new HabboAchievementNotificationMessageEvent(this.onAchievementReceived));
    this._com?.addHabboConnectionMessageEvent(new BadgePointLimitsEvent(this.onBadgePointLimits));
    this._com?.addHabboConnectionMessageEvent(new BadgeReceivedEvent(this.onBadgeReceived));
    this._com?.addHabboConnectionMessageEvent(new AchievementsScoreEvent(this.onAchievementsScore));
    this._com?.addHabboConnectionMessageEvent(new TradingOpenEvent(this.onTradingOpen));
    this._com?.addHabboConnectionMessageEvent(new TradeOpenFailedEvent(this.onTradeOpenFailed));
    this._com?.addHabboConnectionMessageEvent(new TradingCloseEvent(this.onTradingClose));
    this._com?.addHabboConnectionMessageEvent(new TradingCompletedEvent(this.onTradingCompleted));
    this._com?.addHabboConnectionMessageEvent(new TradingAcceptEvent(this.onTradingAccept));
    this._com?.addHabboConnectionMessageEvent(new TradingConfirmationEvent(this.onTradingConfirmation));
    this._com?.addHabboConnectionMessageEvent(new TradingItemListEvent(this.onTradingItemList));
    this._com?.addHabboConnectionMessageEvent(new TradingNotOpenEvent(this.onTradingNotOpen));
    this._com?.addHabboConnectionMessageEvent(new TradingOtherNotAllowedEvent(this.onTradingOtherNotAllowed));
    this._com?.addHabboConnectionMessageEvent(new TradingYouAreNotAllowedEvent(this.onTradingYouAreNotAllowed));
    this._com?.addHabboConnectionMessageEvent(new TradeSilverFeeMessageEvent(this.onTradeSilverFee));
    this._com?.addHabboConnectionMessageEvent(new TradeSilverSetMessageEvent(this.onTradeSilverSet));
    this._com?.addHabboConnectionMessageEvent(new TradeNftAssetInventoryMessageEvent(this.onCollectibles));
    this._com?.addHabboConnectionMessageEvent(new TradeNftAssetsMessageEvent(this.onTradeNfts));
    this._com?.addHabboConnectionMessageEvent(new WiredTradeInitiateMessageEvent(this.onWiredTradeInitiate));
    this._com?.addHabboConnectionMessageEvent(new WiredTradeCancelledMessageEvent(this.onWiredTradeCancelled));
    this._com?.addHabboConnectionMessageEvent(new WiredTradeCompletedMessageEvent(this.onWiredTradeCompleted));
    this._com?.addHabboConnectionMessageEvent(new WiredTradeItemsUpdateMessageEvent(this.onWiredTradeItemsUpdate));
    this._com?.addHabboConnectionMessageEvent(new OpenConnectionMessageEvent(this.onRoomLeft));
    this._com?.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    this._com?.addHabboConnectionMessageEvent(
      new RenamePetResultEvent((t) => {
        let petsModel = this._inventory.petsModel;
        if (t instanceof RenamePetResultEvent && t.getParser().success && petsModel?.isListInitialized()) {
          petsModel.requestPetInventory();
        }
      }),
    );
    this._com?.addHabboConnectionMessageEvent(
      new PetHolidayCreditValueEvent((t) => {
        if (t instanceof PetHolidayCreditValueEvent) {
          this._inventory.petsModel?.setHolidayCreditValue(t.getParser().petHolidayCreditValue);
        }
      }),
    );
    this._com?.addHabboConnectionMessageEvent(
      new SendPetToHolidayResultEvent((t) => {
        if (t instanceof SendPetToHolidayResultEvent) {
          let parser = t.getParser();
          this._inventory.petsModel?.onSendPetToHolidayResult(parser.petId, parser.success);
        }
      }),
    );
    this._com?.addHabboConnectionMessageEvent(new PetInventoryEvent(this.onPets));
    this._com?.addHabboConnectionMessageEvent(new PetAddedToInventoryEvent(this.onPetAdded));
    this._com?.addHabboConnectionMessageEvent(new PetRemovedFromInventoryEvent(this.onPetRemoved));
    this._com?.addHabboConnectionMessageEvent(new BotInventoryEvent(this.onBots));
    this._com?.addHabboConnectionMessageEvent(new BotRemovedFromInventoryEvent(this.onBotRemoved));
    this._com?.addHabboConnectionMessageEvent(new BotAddedToInventoryEvent(this.onBotAdded));
    this._com?.addHabboConnectionMessageEvent(new MarketplaceConfigurationEvent(this.onMarketplaceConfiguration));
    this._com?.addHabboConnectionMessageEvent(new MarketplaceCanMakeOfferResult(this.onMarketplaceCanMakeOfferResult));
    this._com?.addHabboConnectionMessageEvent(new MarketplaceMakeOfferResult(this.onMarketplaceMakeOfferResult));
    this._com?.addHabboConnectionMessageEvent(new MarketplaceMakePrivateOfferResult(this.onMarketplaceMakeOfferResult));
    this._com?.addHabboConnectionMessageEvent(new NftMarketplaceItemStatsEvent(this.onNftMarketplaceItemStats));
    this._com?.addHabboConnectionMessageEvent(
      new NftMarketplaceMakeOfferResultEvent(this.onNftMarketplaceMakeOfferResult),
    );
    this._com?.addHabboConnectionMessageEvent(new MarketplaceItemStatsEvent(this.onMarketplaceItemStats));
    this._com?.addHabboConnectionMessageEvent(new NotEnoughBalanceMessageEvent(this.onNotEnoughCredits));
    this._com?.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights));
    this._com?.addHabboConnectionMessageEvent(new FigureSetIdsEvent(this.onFigureSetIds));
  }
  static {
    inventoryIncomingMessagesSetName(this, "IncomingMessages");
  }
  _com;
  _petFragments = null;
  _furniFragments = null;
  _badgeFragments = null;
  dispose() {
    this._inventory = null;
    this._com = null;
    this._petFragments = null;
    this._furniFragments = null;
    this._badgeFragments = null;
  }
  onFurniList = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FurniListParser);
    if (t == null) return;
    let furniModel = this._inventory.furniModel;
    if (t == null || furniModel == null) return;
    if (!this._inventory.isMainViewInitialized) {
      this._inventory.initializeFurniturePage();
    }
    if (this._furniFragments == null) {
      this._furniFragments = new Array(t.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(t.furniFragment ?? new HabboMap());
    let s = this.addMessageFragment(habboMap, t.totalFragments, t.fragmentNo, this._furniFragments);
    if (s != null) {
      furniModel.insertFurniture(s);
      this._furniFragments = null;
      this._inventory.events.dispatchEvent?.(new HabboInventoryFurniListParsedEvent(InventoryCategory.FURNITURE));
    }
  }, "onFurniList");
  onFurnitureAddOrUpdate = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FurniListAddOrUpdateParser);
    if (t == null) return;
    let furniModel = this._inventory.furniModel;
    if (t == null || furniModel == null || !furniModel.isListInited()) return;
    let a = [];
    for (let s of t.getFurni() ?? []) {
      let o = furniModel.getItemWithStripId(s.itemId);
      if (o != null) {
        let item = o.getItem(s.itemId);
        if (item != null) {
          item.update(s);
          o.hasUnseenItems = true;
        }
      } else {
        o = furniModel.addOrUpdateItem(new FurnitureItem(s), false);
        a.push(o);
      }
    }
    if (a.length > 0) {
      furniModel.updateUnseenItemsThumbs(a, false);
    }
    furniModel.setViewToState();
    furniModel.updateView();
  }, "onFurnitureAddOrUpdate");
  onFurniListRemove = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FurniListRemoveParser);
    if (t != null && t != null) {
      this._inventory.furniModel?.removeFurni(t.stripId);
    }
  }, "onFurniListRemove");
  onFurniListRemoveMultiple = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FurniListRemoveMultipleParser);
    if (t != null && t != null) {
      this._inventory.furniModel?.removeMultipleFurni(t.stripIds ?? []);
    }
  }, "onFurniListRemoveMultiple");
  onFurniListInvalidate = inventoryIncomingMessagesSetName((e) => {
    this._inventory.setInventoryCategoryInit(InventoryCategory.FURNITURE, false);
    this._inventory.setInventoryCategoryInit(InventoryCategory.RENTABLES, false);
  }, "onFurniListInvalidate");
  onPostItPlaced = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, PostItPlacedParser);
    if (t == null) return;
    let r = t != null ? (this._inventory.furniModel?.getItemWithStripId(t.id) ?? null) : null;
    if (r == null || t == null) return;
    let item = r.getItem(t.id);
    if (item != null) {
      r.remove(t.id);
      if (t.itemsLeft > 0) {
        item.stuffData = item.stuffData;
        r.unshift(item);
      }
      this._inventory.furniModel?.updateView();
    }
  }, "onPostItPlaced");
  onAvatarEffects = inventoryIncomingMessagesSetName((e) => {
    let effectsModel = this._inventory.effectsModel;
    let r = ClassUtils.getParserAs(e, AvatarEffectsMessageParser);
    if (r != null && !(effectsModel == null || r == null)) {
      for (let a of r.effects ?? []) {
        let effect = new Effect();
        effect.type = a.type;
        effect.subType = a.subType;
        effect.duration = a.duration;
        effect.isPermanent = a.isPermanent;
        effect.amountInInventory = a.inactiveEffectsInInventory;
        if (a.secondsLeftIfActive >= 0) {
          effect.isActive = true;
          effect.secondsLeft = a.secondsLeftIfActive;
          effect.amountInInventory += 1;
        } else {
          if (a.secondsLeftIfActive === -1) {
            effect.isActive = false;
            effect.secondsLeft = a.duration;
          }
        }
        effectsModel.addEffect(effect, false);
      }
      this._inventory.setInventoryCategoryInit(InventoryCategory.EFFECTS);
      effectsModel.refreshViews();
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffects");
  onAvatarEffectActivated = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectActivatedMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (!(t == null || effectsModel == null)) {
      effectsModel.setEffectActivated(t.type);
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectAdded = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectAddedMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (t == null || effectsModel == null) return;
    let effect = new Effect();
    effect.type = t.type;
    effect.subType = t.subType;
    effect.duration = t.duration;
    effect.secondsLeft = t.duration;
    effect.isPermanent = t.isPermanent;
    effect.amountInInventory = 1;
    effectsModel.addEffect(effect);
    this._inventory.notifyChangedEffects();
  }, "onAvatarEffectAdded");
  onAvatarEffectExpired = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectExpiredMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (!(t == null || effectsModel == null)) {
      effectsModel.setEffectExpired(t.type);
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffectExpired");
  onClubStatus = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ScrSendUserInfoMessageParser);
    if (t != null) {
      if (!(t.productName !== "habbo_club" && t.productName !== "club_habbo")) {
        this._inventory.setClubStatus(
          t.periodsSubscribedAhead,
          t.daysToPeriodEnd,
          t.hasEverBeenMember,
          t.isVIP,
          t.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_DISCOUNT_AVAILABLE,
          t.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_CITIZENSHIP_DISCOUNT,
          t.minutesUntilExpiration,
          t.minutesSinceLastModified,
        );
      }
    }
  }, "onClubStatus");
  onBadges = inventoryIncomingMessagesSetName((e) => {
    let badgesModel = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, BadgesParser);
    if (r == null || badgesModel == null || r == null) return;
    if (this._badgeFragments == null) {
      this._badgeFragments = new Array(r.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(r.currentFragment ?? new HabboMap());
    let s = this.addMessageFragment(habboMap, r.totalFragments, r.fragmentNo, this._badgeFragments);
    if (s != null) {
      badgesModel.initBadges(s);
      this._inventory.setInventoryCategoryInit(InventoryCategory.BADGES);
      badgesModel.updateView();
      this._badgeFragments = null;
    }
  }, "onBadges");
  onBadgePointLimits = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, BadgePointLimitsParser);
    if (t != null) for (let r of t.data) this._inventory.localization?.setBadgePointLimit(r.badgeId, r.limit);
  }, "onBadgePointLimits");
  onUserBadges = inventoryIncomingMessagesSetName((e) => {
    let t = e;
    if (t.userId !== this._inventory.sessionData?.userId) return;
    let badgesModel = this._inventory.badgesModel;
    if (badgesModel != null) {
      for (let a of t.selectedBadges) badgesModel.updateBadge(a.badgeCode, true, 0, a.ownerCount, a.badgeRarityId);
      badgesModel.updateView();
    }
  }, "onUserBadges");
  onAchievementReceived = inventoryIncomingMessagesSetName((e) => {
    let badgesModel = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, HabboAchievementNotificationMessageParser);
    if (r == null) return;
    let data = r?.data ?? null;
    if (!(badgesModel == null || data == null)) {
      badgesModel.updateBadge(data.badgeCode, false, data.badgeId, data.ownerCount, data.badgeRarityId);
      badgesModel.removeBadge(data.removedBadgeCode);
      badgesModel.updateView();
    }
  }, "onAchievementReceived");
  onBadgeReceived = inventoryIncomingMessagesSetName((e) => {
    let badgesModel = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, BadgeReceivedParser);
    if (r != null) {
      if (!(badgesModel == null || r == null)) {
        badgesModel.updateBadge(r.badgeCode, false, r.badgeId, r.ownerCount, r.badgeRarityId);
        badgesModel.updateView();
      }
    }
  }, "onBadgeReceived");
  onAchievementsScore = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementsScoreMessageParser);
    if (t != null && t != null) {
      this._inventory.localization?.registerParameter("achievements_score_description", "score", String(t.score));
    }
  }, "onAchievementsScore");
  onCollectibles = inventoryIncomingMessagesSetName((e) => {
    let collectiblesModel = this._inventory.collectiblesModel;
    let r = ClassUtils.getParserAs(e, TradeNftAssetInventoryMessageParser);
    if (r == null || collectiblesModel == null || r == null) return;
    let habboMap = new HabboMap();
    for (let s of r.items ?? []) habboMap.add(s.assetId, s);
    collectiblesModel.initCollectibles(habboMap);
  }, "onCollectibles");
  onTradeNfts = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, TradeNftAssetsMessageParser);
    if (t == null) return;
    let collectiblesModel = this._inventory.collectiblesModel;
    if (t == null || collectiblesModel == null) return;
    let a = this.parseNftTradeMap(t.myItems ?? [], collectiblesModel);
    let s = this.parseNftTradeMap(t.theirItems ?? [], collectiblesModel);
    let tradingModel = this._inventory.tradingModel;
    tradingModel?.updateNftItems(a, s, t.myItems?.length ?? 0, t.theirItems?.length ?? 0);
  }, "onTradeNfts");
  parseNftTradeMap(e, t) {
    let habboMap = new HabboMap();
    for (let a of e ?? []) {
      let productCode = a.productCode;
      let o = habboMap.getValue(productCode) ?? null;
      if (o == null) {
        o = new CollectibleGroupedItem(a, [a.assetId], t);
        habboMap.add(productCode, o);
        o.initializeImage();
      } else {
        o.addAssetId(a.assetId);
      }
    }
    return habboMap;
  }
  onTradingOpen = inventoryIncomingMessagesSetName((e) => {
    let sessionData = this._inventory.sessionData;
    let roomSession = this._inventory.roomSession;
    if (sessionData == null || roomSession == null) return;
    this._inventory.toggleInventorySubPage(InventorySubCategory.TRADING);
    let a = e;
    let s = a.userID;
    let userData = roomSession.userDataManager.getUserData(s);
    if (userData == null) return;
    let d = userData.name;
    let c = a.userCanTrade;
    let f = a.otherUserID;
    let userData2 = roomSession.userDataManager.getUserData(f);
    if (userData2 == null) return;
    let b = userData2.name;
    let _ = a.otherUserCanTrade;
    let u = f === sessionData.userId;
    if (f === sessionData.userId) {
      let p = s;
      let m = d;
      let v = c;
      s = f;
      d = b;
      c = _;
      f = p;
      b = m;
      _ = v;
    }
    this._inventory.tradingModel?.startTrading(s, d, c, f, b, _, u);
  }, "onTradingOpen");
  onTradeOpenFailed = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradeOpenFailed");
  onTradingClose = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingClose");
  onTradingCompleted = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingCompleted");
  onTradingAccept = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingAccept");
  onTradeSilverFee = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradeSilverFee");
  onTradeSilverSet = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradeSilverSet");
  onTradingConfirmation = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingConfirmation");
  onTradingItemList = inventoryIncomingMessagesSetName((e) => {
    let t = e;
    let habboMap = new HabboMap();
    let habboMap2 = new HabboMap();
    let userId = this._inventory.sessionData?.userId ?? -1;
    let furniModel = this._inventory.furniModel;
    if (furniModel != null) {
      if (this._inventory.getBoolean("trading.warning.enabled") && t.secondUserNumCredits > 0) {
        let creditGroupItem = furniModel.createCreditGroupItem(t.secondUserNumCredits);
        habboMap2.add(creditGroupItemTypeIdKey, creditGroupItem);
      }
      this.populateItemGroups(t.firstUserItemArray ?? [], habboMap, t.firstUserID === userId);
      this.populateItemGroups(t.secondUserItemArray ?? [], habboMap2, t.secondUserID === userId);
      this._inventory.tradingModel?.updateItemGroupMaps(t, habboMap, habboMap2);
    }
  }, "onTradingItemList");
  populateItemGroups(e, t, r) {
    let furniModel = this._inventory.furniModel;
    if (furniModel != null)
      for (let s of e) {
        let itemTypeId = s.itemTypeId;
        let category = s.category;
        let c = s.itemType + String(itemTypeId);
        let f = this.isFurniExternalImage(s.itemTypeId);
        if (!s.isGroupable || f) {
          c = `itemid${s.itemId}`;
        }
        if (s.category === FurniCategory.POSTER) {
          c = `${itemTypeId}poster${s.stuffData.getLegacyString()}`;
        } else {
          if (s.category === FurniCategory.GUILD_FURNI) {
            c = TradingModel.getGuildFurniType(itemTypeId, s.stuffData);
          }
        }
        let l = s.isGroupable && !f ? (t.getValue(c) ?? null) : null;
        if (l == null) {
          l = furniModel.createGroupItem(itemTypeId, category, s.stuffData);
          t.add(c, l);
        }
        l.push(new FurnitureItem(s));
      }
  }
  isFurniExternalImage(e) {
    return !!this._inventory.getFurnitureData(e, ProductTypeEnum.PRODUCT_TYPE_ITEM)?.isExternalImageType;
  }
  onTradingNotOpen = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingNotOpen");
  onTradingOtherNotAllowed = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingOtherNotAllowed");
  onTradingYouAreNotAllowed = inventoryIncomingMessagesSetName((e) => {
    this._inventory.tradingModel?.handleMessageEvent(e);
  }, "onTradingYouAreNotAllowed");
  onWiredTradeInitiate = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredTradeInitiateMessageParser);
    if (t == null || t == null) return;
    let requirement = t.requirement;
    if (requirement?.rules != null && requirement.rules.youGiveRule == null) {
      console.debug("Initiated a trade where the user gives nothing - not possible");
      return;
    }
    this._inventory.wiredTradingModel?.onWiredTradeInitiate(
      requirement,
      t.showRequirementsImmediate,
      t.overridePreviousTrade,
      t.timeoutSeconds,
    );
  }, "onWiredTradeInitiate");
  onWiredTradeCancelled = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredTradeCancelledMessageParser);
    if (t != null && t != null) {
      this._inventory.wiredTradingModel?.tradeIsCancelled(t.transactionFailureTypeId);
    }
  }, "onWiredTradeCancelled");
  onWiredTradeCompleted = inventoryIncomingMessagesSetName((e) => {
    this._inventory.wiredTradingModel?.tradeIsCompleted();
  }, "onWiredTradeCompleted");
  onWiredTradeItemsUpdate = inventoryIncomingMessagesSetName((e) => {
    let habboMap = new HabboMap();
    let habboMap2 = new HabboMap();
    let furniModel = this._inventory.furniModel;
    let s = ClassUtils.getParserAs(e, WiredTradeItemsUpdateMessageParser);
    if (s == null || furniModel == null || s == null) return;
    let tradingItems = s.tradingItems;
    if (tradingItems.secondUserNumCredits > 0) {
      let creditGroupItem = furniModel.createCreditGroupItem(tradingItems.secondUserNumCredits);
      habboMap2.add(creditGroupItemTypeIdKey, creditGroupItem);
    }
    this.populateItemGroups(tradingItems.firstUserItemArray ?? [], habboMap, true);
    this.populateItemGroups(tradingItems.secondUserItemArray ?? [], habboMap2, false);
    this._inventory.wiredTradingModel?.updateItemGroupMaps(tradingItems, habboMap, habboMap2, s.canAccept, s.extra);
  }, "onWiredTradeItemsUpdate");
  onPets = inventoryIncomingMessagesSetName((e) => {
    let petsModel = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetInventoryMessageParser);
    if (r == null || petsModel == null || r == null) return;
    if (this._petFragments == null) {
      this._petFragments = new Array(r.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(r.petListFragment);
    let s = this.addMessageFragment(habboMap, r.totalFragments, r.fragmentNo, this._petFragments);
    if (s != null) {
      petsModel.updatePets(s);
      this._petFragments = null;
    }
  }, "onPets");
  onPetAdded = inventoryIncomingMessagesSetName((e) => {
    let petsModel = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetAddedToInventoryParser);
    if (r != null) {
      if (!(petsModel == null || r == null)) {
        if (r.pet != null) {
          petsModel.addPet(r.pet);
        }
        r.openInventory();
      }
    }
  }, "onPetAdded");
  onPetRemoved = inventoryIncomingMessagesSetName((e) => {
    let petsModel = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetRemovedFromInventoryParser);
    if (r != null) {
      if (!(petsModel == null || r == null)) {
        petsModel.onPetRemovedFromInventory(r.petId);
      }
    }
  }, "onPetRemoved");
  onBots = inventoryIncomingMessagesSetName((e) => {
    let botsModel = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotInventoryMessageParser);
    if (r != null) {
      if (!(botsModel == null || r == null)) {
        botsModel.updateItems(r.items ?? new HabboMap());
        this._inventory.setInventoryCategoryInit(InventoryCategory.BOTS);
        botsModel.setListInitialized();
      }
    }
  }, "onBots");
  onBotRemoved = inventoryIncomingMessagesSetName((e) => {
    let botsModel = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotRemovedFromInventoryParser);
    if (r != null) {
      if (!(botsModel == null || r == null)) {
        botsModel.removeItem(r.itemId);
      }
    }
  }, "onBotRemoved");
  onBotAdded = inventoryIncomingMessagesSetName((e) => {
    let botsModel = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotAddedToInventoryParser);
    if (r != null) {
      if (!(botsModel == null || r == null || botsModel.items.length >= this._inventory.botsMax)) {
        if (r.item != null) {
          botsModel.addItem(r.item);
        }
      }
    }
  }, "onBotAdded");
  onMarketplaceConfiguration = inventoryIncomingMessagesSetName((e) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceConfigurationParser);
    if (r != null) {
      if (!(marketplaceModel == null || r == null)) {
        marketplaceModel.isEnabled = r.isEnabled;
        marketplaceModel.commission = r.commission;
        marketplaceModel.tokenBatchPrice = r.tokenBatchPrice;
        marketplaceModel.tokenBatchSize = r.tokenBatchSize;
        marketplaceModel.offerMinPrice = r.offerMinPrice;
        marketplaceModel.offerMaxPrice = r.offerMaxPrice;
        marketplaceModel.expirationHours = r.expirationHours;
        marketplaceModel.averagePricePeriod = r.averagePricePeriod;
        marketplaceModel.sellingFeePercentage = r.sellingFeePercentage;
        marketplaceModel.revenueLimit = r.revenueLimit;
        marketplaceModel.halfTaxLimit = r.halfTaxLimit;
        marketplaceModel.nftEnabled = r.nftEnabled;
        marketplaceModel.nftOfferMinPrice = r.nftOfferMinPrice;
        marketplaceModel.nftOfferMaxPrice = r.nftOfferMaxPrice;
        marketplaceModel.nftExpirationMinutes = r.nftExpirationMinutes;
        marketplaceModel.nftSellingFeePercentage = r.nftSellingFeePercentage;
        marketplaceModel.nftHalfTaxLimit = r.nftHalfTaxLimit;
        this._inventory.setInventoryCategoryInit(InventoryCategory.MARKETPLACE);
        this._inventory.furniModel?.updateView();
      }
    }
  }, "onMarketplaceConfiguration");
  onMarketplaceCanMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceCanMakeOfferResultParser);
    if (r != null) {
      if (!(marketplaceModel == null || r == null)) {
        marketplaceModel.proceedOfferMaking(r.resultCode, r.tokenCount);
      }
    }
  }, "onMarketplaceCanMakeOfferResult");
  onMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceMakeOfferResultParser);
    if (r != null) {
      if (!(marketplaceModel == null || r == null)) {
        marketplaceModel.endOfferMaking(r.result);
      }
    }
  }, "onMarketplaceMakeOfferResult");
  onNftMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser != null) {
      this._inventory.marketplaceModel?.endOfferMaking(parser.result);
    }
  }, "onNftMarketplaceMakeOfferResult");
  onNftMarketplaceItemStats = inventoryIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser == null) return;
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.averagePrice = parser.averagePrice;
    marketplaceItemStats.offerCount = parser.offerCount;
    marketplaceItemStats.historyLength = parser.historyLength;
    marketplaceItemStats.dayOffsets = parser.dayOffsets ?? [];
    marketplaceItemStats.averagePrices = parser.averagePrices ?? [];
    marketplaceItemStats.soldAmounts = parser.soldAmounts ?? [];
    marketplaceItemStats.lowestCurrentPrice = parser.lowestCurrentPrice;
    marketplaceItemStats.suggestedPrice = parser.suggestedPrice;
    this._inventory.marketplaceModel?.setNftItemStats(marketplaceItemStats);
  }, "onNftMarketplaceItemStats");
  onMarketplaceItemStats = inventoryIncomingMessagesSetName((e) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceItemStatsParser);
    if (r == null || marketplaceModel == null || r == null) return;
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.averagePrice = r.averagePrice;
    marketplaceItemStats.offerCount = r.offerCount;
    marketplaceItemStats.historyLength = r.historyLength;
    marketplaceItemStats.dayOffsets = r.dayOffsets;
    marketplaceItemStats.averagePrices = r.averagePrices;
    marketplaceItemStats.soldAmounts = r.soldAmounts;
    marketplaceItemStats.furniCategoryId = r.furniCategoryId;
    marketplaceItemStats.furniTypeId = r.furniTypeId;
    marketplaceItemStats.lowestCurrentPrice = r.lowestCurrentPrice;
    marketplaceItemStats.suggestedPrice = r.suggestedPrice;
    marketplaceModel.setItemStats(marketplaceItemStats);
  }, "onMarketplaceItemStats");
  onNotEnoughCredits = inventoryIncomingMessagesSetName((e) => {
    this._inventory.marketplaceModel?.onNotEnoughCredits();
  }, "onNotEnoughCredits");
  onUserRights = inventoryIncomingMessagesSetName((e) => {
    if (this._inventory.isInventoryCategoryInit(InventoryCategory.MARKETPLACE)) {
      this._inventory.marketplaceModel?.requestInitialization();
    }
  }, "onUserRights");
  onFigureSetIds = inventoryIncomingMessagesSetName((e) => {
    this._inventory.updatePurchasedFigureSetIds(e.getParser().figureSetIds, e.getParser().boundFurnitureNames);
  }, "onFigureSetIds");
  onRoomEnter = inventoryIncomingMessagesSetName((e) => {
    if (this._inventory.getBoolean("effects.reactivate.on.room.entry")) {
      this._inventory.effectsModel?.reactivateLastEffect();
    }
    this._inventory.furniModel?.roomEntered();
  }, "onRoomEnter");
  onRoomLeft = inventoryIncomingMessagesSetName((e) => {
    this._inventory.closeView();
    this._inventory.furniModel?.roomLeft();
  }, "onRoomLeft");
  addMessageFragment(e, t, r, a) {
    if (t === 1) return e;
    a[r] = e;
    for (let o of a) if (o == null) return null;
    let habboMap = new HabboMap();
    for (let o of a)
      if (o != null) {
        habboMap.concatenate(o);
        o.dispose();
      }
    return habboMap;
  }
};
