var inventoryIncomingMessagesDefineProperty = Object.defineProperty;
var inventoryIncomingMessagesSetName = __name(
  (i, e) => inventoryIncomingMessagesDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var creditGroupItemTypeIdKey = "credit_groupitem_type_id";
var InventoryIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(e) {
    this._inventory = e;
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
        let r = this._inventory.petsModel;
        if (t instanceof RenamePetResultEvent && t.getParser().success && r?.isListInitialized()) {
          r.requestPetInventory();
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
          let r = t.getParser();
          this._inventory.petsModel?.onSendPetToHolidayResult(r.petId, r.success);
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
    let r = this._inventory.furniModel;
    if (t == null || r == null) return;
    if (!this._inventory.isMainViewInitialized) {
      this._inventory.initializeFurniturePage();
    }
    if (this._furniFragments == null) {
      this._furniFragments = new Array(t.totalFragments).fill(null);
    }
    let a = new HabboMap();
    a.concatenate(t.furniFragment ?? new HabboMap());
    let s = this.addMessageFragment(a, t.totalFragments, t.fragmentNo, this._furniFragments);
    if (s != null) {
      r.insertFurniture(s);
      this._furniFragments = null;
      this._inventory.events.dispatchEvent?.(new HabboInventoryFurniListParsedEvent(InventoryCategory.FURNITURE));
    }
  }, "onFurniList");
  onFurnitureAddOrUpdate = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FurniListAddOrUpdateParser);
    if (t == null) return;
    let r = this._inventory.furniModel;
    if (t == null || r == null || !r.isListInited()) return;
    let a = [];
    for (let s of t.getFurni() ?? []) {
      let o = r.getItemWithStripId(s.itemId);
      if (o != null) {
        let d = o.getItem(s.itemId);
        if (d != null) {
          d.update(s);
          o.hasUnseenItems = true;
        }
      } else {
        o = r.addOrUpdateItem(new FurnitureItem(s), false);
        a.push(o);
      }
    }
    if (a.length > 0) {
      r.updateUnseenItemsThumbs(a, false);
    }
    r.setViewToState();
    r.updateView();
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
    let a = r.getItem(t.id);
    if (a != null) {
      r.remove(t.id);
      if (t.itemsLeft > 0) {
        a.stuffData = a.stuffData;
        r.unshift(a);
      }
      this._inventory.furniModel?.updateView();
    }
  }, "onPostItPlaced");
  onAvatarEffects = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.effectsModel;
    let r = ClassUtils.getParserAs(e, AvatarEffectsMessageParser);
    if (r != null && !(t == null || r == null)) {
      for (let a of r.effects ?? []) {
        let s = new Effect();
        s.type = a.type;
        s.subType = a.subType;
        s.duration = a.duration;
        s.isPermanent = a.isPermanent;
        s.amountInInventory = a.inactiveEffectsInInventory;
        if (a.secondsLeftIfActive >= 0) {
          s.isActive = true;
          s.secondsLeft = a.secondsLeftIfActive;
          s.amountInInventory += 1;
        } else {
          if (a.secondsLeftIfActive === -1) {
            s.isActive = false;
            s.secondsLeft = a.duration;
          }
        }
        t.addEffect(s, false);
      }
      this._inventory.setInventoryCategoryInit(InventoryCategory.EFFECTS);
      t.refreshViews();
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffects");
  onAvatarEffectActivated = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectActivatedMessageParser);
    let r = this._inventory.effectsModel;
    if (!(t == null || r == null)) {
      r.setEffectActivated(t.type);
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectAdded = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectAddedMessageParser);
    let r = this._inventory.effectsModel;
    if (t == null || r == null) return;
    let a = new Effect();
    a.type = t.type;
    a.subType = t.subType;
    a.duration = t.duration;
    a.secondsLeft = t.duration;
    a.isPermanent = t.isPermanent;
    a.amountInInventory = 1;
    r.addEffect(a);
    this._inventory.notifyChangedEffects();
  }, "onAvatarEffectAdded");
  onAvatarEffectExpired = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AvatarEffectExpiredMessageParser);
    let r = this._inventory.effectsModel;
    if (!(t == null || r == null)) {
      r.setEffectExpired(t.type);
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
    let t = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, BadgesParser);
    if (r == null || t == null || r == null) return;
    if (this._badgeFragments == null) {
      this._badgeFragments = new Array(r.totalFragments).fill(null);
    }
    let a = new HabboMap();
    a.concatenate(r.currentFragment ?? new HabboMap());
    let s = this.addMessageFragment(a, r.totalFragments, r.fragmentNo, this._badgeFragments);
    if (s != null) {
      t.initBadges(s);
      this._inventory.setInventoryCategoryInit(InventoryCategory.BADGES);
      t.updateView();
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
    let r = this._inventory.badgesModel;
    if (r != null) {
      for (let a of t.selectedBadges) r.updateBadge(a.badgeCode, true, 0, a.ownerCount, a.badgeRarityId);
      r.updateView();
    }
  }, "onUserBadges");
  onAchievementReceived = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, HabboAchievementNotificationMessageParser);
    if (r == null) return;
    let a = r?.data ?? null;
    if (!(t == null || a == null)) {
      t.updateBadge(a.badgeCode, false, a.badgeId, a.ownerCount, a.badgeRarityId);
      t.removeBadge(a.removedBadgeCode);
      t.updateView();
    }
  }, "onAchievementReceived");
  onBadgeReceived = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.badgesModel;
    let r = ClassUtils.getParserAs(e, BadgeReceivedParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.updateBadge(r.badgeCode, false, r.badgeId, r.ownerCount, r.badgeRarityId);
        t.updateView();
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
    let t = this._inventory.collectiblesModel;
    let r = ClassUtils.getParserAs(e, TradeNftAssetInventoryMessageParser);
    if (r == null || t == null || r == null) return;
    let a = new HabboMap();
    for (let s of r.items ?? []) a.add(s.assetId, s);
    t.initCollectibles(a);
  }, "onCollectibles");
  onTradeNfts = inventoryIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, TradeNftAssetsMessageParser);
    if (t == null) return;
    let r = this._inventory.collectiblesModel;
    if (t == null || r == null) return;
    let a = this.parseNftTradeMap(t.myItems ?? [], r);
    let s = this.parseNftTradeMap(t.theirItems ?? [], r);
    let o = this._inventory.tradingModel;
    o?.updateNftItems(a, s, t.myItems?.length ?? 0, t.theirItems?.length ?? 0);
  }, "onTradeNfts");
  parseNftTradeMap(e, t) {
    let r = new HabboMap();
    for (let a of e ?? []) {
      let s = a.productCode;
      let o = r.getValue(s) ?? null;
      if (o == null) {
        o = new CollectibleGroupedItem(a, [a.assetId], t);
        r.add(s, o);
        o.initializeImage();
      } else {
        o.addAssetId(a.assetId);
      }
    }
    return r;
  }
  onTradingOpen = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.sessionData;
    let r = this._inventory.roomSession;
    if (t == null || r == null) return;
    this._inventory.toggleInventorySubPage(InventorySubCategory.TRADING);
    let a = e;
    let s = a.userID;
    let o = r.userDataManager.getUserData(s);
    if (o == null) return;
    let d = o.name;
    let c = a.userCanTrade;
    let f = a.otherUserID;
    let l = r.userDataManager.getUserData(f);
    if (l == null) return;
    let b = l.name;
    let _ = a.otherUserCanTrade;
    let u = f === t.userId;
    if (f === t.userId) {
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
    let r = new HabboMap();
    let a = new HabboMap();
    let s = this._inventory.sessionData?.userId ?? -1;
    let o = this._inventory.furniModel;
    if (o != null) {
      if (this._inventory.getBoolean("trading.warning.enabled") && t.secondUserNumCredits > 0) {
        let d = o.createCreditGroupItem(t.secondUserNumCredits);
        a.add(creditGroupItemTypeIdKey, d);
      }
      this.populateItemGroups(t.firstUserItemArray ?? [], r, t.firstUserID === s);
      this.populateItemGroups(t.secondUserItemArray ?? [], a, t.secondUserID === s);
      this._inventory.tradingModel?.updateItemGroupMaps(t, r, a);
    }
  }, "onTradingItemList");
  populateItemGroups(e, t, r) {
    let a = this._inventory.furniModel;
    if (a != null)
      for (let s of e) {
        let o = s.itemTypeId;
        let d = s.category;
        let c = s.itemType + String(o);
        let f = this.isFurniExternalImage(s.itemTypeId);
        if (!s.isGroupable || f) {
          c = `itemid${s.itemId}`;
        }
        if (s.category === FurniCategory.POSTER) {
          c = `${o}poster${s.stuffData.getLegacyString()}`;
        } else {
          if (s.category === FurniCategory.GUILD_FURNI) {
            c = TradingModel.getGuildFurniType(o, s.stuffData);
          }
        }
        let l = s.isGroupable && !f ? (t.getValue(c) ?? null) : null;
        if (l == null) {
          l = a.createGroupItem(o, d, s.stuffData);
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
    let r = t.requirement;
    if (r?.rules != null && r.rules.youGiveRule == null) {
      console.debug("Initiated a trade where the user gives nothing - not possible");
      return;
    }
    this._inventory.wiredTradingModel?.onWiredTradeInitiate(
      r,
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
    let t = new HabboMap();
    let r = new HabboMap();
    let a = this._inventory.furniModel;
    let s = ClassUtils.getParserAs(e, WiredTradeItemsUpdateMessageParser);
    if (s == null || a == null || s == null) return;
    let o = s.tradingItems;
    if (o.secondUserNumCredits > 0) {
      let d = a.createCreditGroupItem(o.secondUserNumCredits);
      r.add(creditGroupItemTypeIdKey, d);
    }
    this.populateItemGroups(o.firstUserItemArray ?? [], t, true);
    this.populateItemGroups(o.secondUserItemArray ?? [], r, false);
    this._inventory.wiredTradingModel?.updateItemGroupMaps(o, t, r, s.canAccept, s.extra);
  }, "onWiredTradeItemsUpdate");
  onPets = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetInventoryMessageParser);
    if (r == null || t == null || r == null) return;
    if (this._petFragments == null) {
      this._petFragments = new Array(r.totalFragments).fill(null);
    }
    let a = new HabboMap();
    a.concatenate(r.petListFragment);
    let s = this.addMessageFragment(a, r.totalFragments, r.fragmentNo, this._petFragments);
    if (s != null) {
      t.updatePets(s);
      this._petFragments = null;
    }
  }, "onPets");
  onPetAdded = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetAddedToInventoryParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        if (r.pet != null) {
          t.addPet(r.pet);
        }
        r.openInventory();
      }
    }
  }, "onPetAdded");
  onPetRemoved = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.petsModel;
    let r = ClassUtils.getParserAs(e, PetRemovedFromInventoryParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.onPetRemovedFromInventory(r.petId);
      }
    }
  }, "onPetRemoved");
  onBots = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotInventoryMessageParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.updateItems(r.items ?? new HabboMap());
        this._inventory.setInventoryCategoryInit(InventoryCategory.BOTS);
        t.setListInitialized();
      }
    }
  }, "onBots");
  onBotRemoved = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotRemovedFromInventoryParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.removeItem(r.itemId);
      }
    }
  }, "onBotRemoved");
  onBotAdded = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.botsModel;
    let r = ClassUtils.getParserAs(e, BotAddedToInventoryParser);
    if (r != null) {
      if (!(t == null || r == null || t.items.length >= this._inventory.botsMax)) {
        if (r.item != null) {
          t.addItem(r.item);
        }
      }
    }
  }, "onBotAdded");
  onMarketplaceConfiguration = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceConfigurationParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.isEnabled = r.isEnabled;
        t.commission = r.commission;
        t.tokenBatchPrice = r.tokenBatchPrice;
        t.tokenBatchSize = r.tokenBatchSize;
        t.offerMinPrice = r.offerMinPrice;
        t.offerMaxPrice = r.offerMaxPrice;
        t.expirationHours = r.expirationHours;
        t.averagePricePeriod = r.averagePricePeriod;
        t.sellingFeePercentage = r.sellingFeePercentage;
        t.revenueLimit = r.revenueLimit;
        t.halfTaxLimit = r.halfTaxLimit;
        t.nftEnabled = r.nftEnabled;
        t.nftOfferMinPrice = r.nftOfferMinPrice;
        t.nftOfferMaxPrice = r.nftOfferMaxPrice;
        t.nftExpirationMinutes = r.nftExpirationMinutes;
        t.nftSellingFeePercentage = r.nftSellingFeePercentage;
        t.nftHalfTaxLimit = r.nftHalfTaxLimit;
        this._inventory.setInventoryCategoryInit(InventoryCategory.MARKETPLACE);
        this._inventory.furniModel?.updateView();
      }
    }
  }, "onMarketplaceConfiguration");
  onMarketplaceCanMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceCanMakeOfferResultParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.proceedOfferMaking(r.resultCode, r.tokenCount);
      }
    }
  }, "onMarketplaceCanMakeOfferResult");
  onMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceMakeOfferResultParser);
    if (r != null) {
      if (!(t == null || r == null)) {
        t.endOfferMaking(r.result);
      }
    }
  }, "onMarketplaceMakeOfferResult");
  onNftMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t != null) {
      this._inventory.marketplaceModel?.endOfferMaking(t.result);
    }
  }, "onNftMarketplaceMakeOfferResult");
  onNftMarketplaceItemStats = inventoryIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t == null) return;
    let r = new MarketplaceItemStats();
    r.averagePrice = t.averagePrice;
    r.offerCount = t.offerCount;
    r.historyLength = t.historyLength;
    r.dayOffsets = t.dayOffsets ?? [];
    r.averagePrices = t.averagePrices ?? [];
    r.soldAmounts = t.soldAmounts ?? [];
    r.lowestCurrentPrice = t.lowestCurrentPrice;
    r.suggestedPrice = t.suggestedPrice;
    this._inventory.marketplaceModel?.setNftItemStats(r);
  }, "onNftMarketplaceItemStats");
  onMarketplaceItemStats = inventoryIncomingMessagesSetName((e) => {
    let t = this._inventory.marketplaceModel;
    let r = ClassUtils.getParserAs(e, MarketplaceItemStatsParser);
    if (r == null || t == null || r == null) return;
    let a = new MarketplaceItemStats();
    a.averagePrice = r.averagePrice;
    a.offerCount = r.offerCount;
    a.historyLength = r.historyLength;
    a.dayOffsets = r.dayOffsets;
    a.averagePrices = r.averagePrices;
    a.soldAmounts = r.soldAmounts;
    a.furniCategoryId = r.furniCategoryId;
    a.furniTypeId = r.furniTypeId;
    a.lowestCurrentPrice = r.lowestCurrentPrice;
    a.suggestedPrice = r.suggestedPrice;
    t.setItemStats(a);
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
    let s = new HabboMap();
    for (let o of a)
      if (o != null) {
        s.concatenate(o);
        o.dispose();
      }
    return s;
  }
};
