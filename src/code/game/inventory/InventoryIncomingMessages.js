var inventoryIncomingMessagesDefineProperty = Object.defineProperty;
var inventoryIncomingMessagesSetName = __name(
  (target, value) => inventoryIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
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
      new RenamePetResultEvent((event) => {
        let petsModel = this._inventory.petsModel;
        if (event instanceof RenamePetResultEvent && event.getParser().success && petsModel?.isListInitialized()) {
          petsModel.requestPetInventory();
        }
      }),
    );
    this._com?.addHabboConnectionMessageEvent(
      new PetHolidayCreditValueEvent((event) => {
        if (event instanceof PetHolidayCreditValueEvent) {
          this._inventory.petsModel?.setHolidayCreditValue(event.getParser().petHolidayCreditValue);
        }
      }),
    );
    this._com?.addHabboConnectionMessageEvent(
      new SendPetToHolidayResultEvent((event) => {
        if (event instanceof SendPetToHolidayResultEvent) {
          let parser = event.getParser();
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
  onFurniList = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FurniListParser);
    if (parser == null) return;
    let furniModel = this._inventory.furniModel;
    if (parser == null || furniModel == null) return;
    if (!this._inventory.isMainViewInitialized) {
      this._inventory.initializeFurniturePage();
    }
    if (this._furniFragments == null) {
      this._furniFragments = new Array(parser.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(parser.furniFragment ?? new HabboMap());
    let furniture = this.addMessageFragment(habboMap, parser.totalFragments, parser.fragmentNo, this._furniFragments);
    if (furniture != null) {
      furniModel.insertFurniture(furniture);
      this._furniFragments = null;
      this._inventory.events.dispatchEvent?.(new HabboInventoryFurniListParsedEvent(InventoryCategory.FURNITURE));
    }
  }, "onFurniList");
  onFurnitureAddOrUpdate = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FurniListAddOrUpdateParser);
    if (parser == null) return;
    let furniModel = this._inventory.furniModel;
    if (parser == null || furniModel == null || !furniModel.isListInited()) return;
    let addedGroups = [];
    for (let furniData of parser.getFurni() ?? []) {
      let groupItem = furniModel.getItemWithStripId(furniData.itemId);
      if (groupItem != null) {
        let item = groupItem.getItem(furniData.itemId);
        if (item != null) {
          item.update(furniData);
          groupItem.hasUnseenItems = true;
        }
      } else {
        groupItem = furniModel.addOrUpdateItem(new FurnitureItem(furniData), false);
        addedGroups.push(groupItem);
      }
    }
    if (addedGroups.length > 0) {
      furniModel.updateUnseenItemsThumbs(addedGroups, false);
    }
    furniModel.setViewToState();
    furniModel.updateView();
  }, "onFurnitureAddOrUpdate");
  onFurniListRemove = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FurniListRemoveParser);
    if (parser != null && parser != null) {
      this._inventory.furniModel?.removeFurni(parser.stripId);
    }
  }, "onFurniListRemove");
  onFurniListRemoveMultiple = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FurniListRemoveMultipleParser);
    if (parser != null && parser != null) {
      this._inventory.furniModel?.removeMultipleFurni(parser.stripIds ?? []);
    }
  }, "onFurniListRemoveMultiple");
  onFurniListInvalidate = inventoryIncomingMessagesSetName((event) => {
    this._inventory.setInventoryCategoryInit(InventoryCategory.FURNITURE, false);
    this._inventory.setInventoryCategoryInit(InventoryCategory.RENTABLES, false);
  }, "onFurniListInvalidate");
  onPostItPlaced = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, PostItPlacedParser);
    if (parser == null) return;
    let groupItem = parser != null ? (this._inventory.furniModel?.getItemWithStripId(parser.id) ?? null) : null;
    if (groupItem == null || parser == null) return;
    let item = groupItem.getItem(parser.id);
    if (item != null) {
      groupItem.remove(parser.id);
      if (parser.itemsLeft > 0) {
        item.stuffData = item.stuffData;
        groupItem.unshift(item);
      }
      this._inventory.furniModel?.updateView();
    }
  }, "onPostItPlaced");
  onAvatarEffects = inventoryIncomingMessagesSetName((event) => {
    let effectsModel = this._inventory.effectsModel;
    let parser = ClassUtils.getParserAs(event, AvatarEffectsMessageParser);
    if (parser != null && !(effectsModel == null || parser == null)) {
      for (let effectData of parser.effects ?? []) {
        let effect = new Effect();
        effect.type = effectData.type;
        effect.subType = effectData.subType;
        effect.duration = effectData.duration;
        effect.isPermanent = effectData.isPermanent;
        effect.amountInInventory = effectData.inactiveEffectsInInventory;
        if (effectData.secondsLeftIfActive >= 0) {
          effect.isActive = true;
          effect.secondsLeft = effectData.secondsLeftIfActive;
          effect.amountInInventory += 1;
        } else {
          if (effectData.secondsLeftIfActive === -1) {
            effect.isActive = false;
            effect.secondsLeft = effectData.duration;
          }
        }
        effectsModel.addEffect(effect, false);
      }
      this._inventory.setInventoryCategoryInit(InventoryCategory.EFFECTS);
      effectsModel.refreshViews();
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffects");
  onAvatarEffectActivated = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AvatarEffectActivatedMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (!(parser == null || effectsModel == null)) {
      effectsModel.setEffectActivated(parser.type);
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectAdded = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AvatarEffectAddedMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (parser == null || effectsModel == null) return;
    let effect = new Effect();
    effect.type = parser.type;
    effect.subType = parser.subType;
    effect.duration = parser.duration;
    effect.secondsLeft = parser.duration;
    effect.isPermanent = parser.isPermanent;
    effect.amountInInventory = 1;
    effectsModel.addEffect(effect);
    this._inventory.notifyChangedEffects();
  }, "onAvatarEffectAdded");
  onAvatarEffectExpired = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AvatarEffectExpiredMessageParser);
    let effectsModel = this._inventory.effectsModel;
    if (!(parser == null || effectsModel == null)) {
      effectsModel.setEffectExpired(parser.type);
      this._inventory.notifyChangedEffects();
    }
  }, "onAvatarEffectExpired");
  onClubStatus = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ScrSendUserInfoMessageParser);
    if (parser != null) {
      if (!(parser.productName !== "habbo_club" && parser.productName !== "club_habbo")) {
        this._inventory.setClubStatus(
          parser.periodsSubscribedAhead,
          parser.daysToPeriodEnd,
          parser.hasEverBeenMember,
          parser.isVIP,
          parser.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_DISCOUNT_AVAILABLE,
          parser.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_CITIZENSHIP_DISCOUNT,
          parser.minutesUntilExpiration,
          parser.minutesSinceLastModified,
        );
      }
    }
  }, "onClubStatus");
  onBadges = inventoryIncomingMessagesSetName((event) => {
    let badgesModel = this._inventory.badgesModel;
    let parser = ClassUtils.getParserAs(event, BadgesParser);
    if (parser == null || badgesModel == null || parser == null) return;
    if (this._badgeFragments == null) {
      this._badgeFragments = new Array(parser.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(parser.currentFragment ?? new HabboMap());
    let badges = this.addMessageFragment(habboMap, parser.totalFragments, parser.fragmentNo, this._badgeFragments);
    if (badges != null) {
      badgesModel.initBadges(badges);
      this._inventory.setInventoryCategoryInit(InventoryCategory.BADGES);
      badgesModel.updateView();
      this._badgeFragments = null;
    }
  }, "onBadges");
  onBadgePointLimits = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, BadgePointLimitsParser);
    if (parser != null)
      for (let pointLimit of parser.data)
        this._inventory.localization?.setBadgePointLimit(pointLimit.badgeId, pointLimit.limit);
  }, "onBadgePointLimits");
  onUserBadges = inventoryIncomingMessagesSetName((event) => {
    let badgesEvent = event;
    if (badgesEvent.userId !== this._inventory.sessionData?.userId) return;
    let badgesModel = this._inventory.badgesModel;
    if (badgesModel != null) {
      for (let badge of badgesEvent.selectedBadges)
        badgesModel.updateBadge(badge.badgeCode, true, 0, badge.ownerCount, badge.badgeRarityId);
      badgesModel.updateView();
    }
  }, "onUserBadges");
  onAchievementReceived = inventoryIncomingMessagesSetName((event) => {
    let badgesModel = this._inventory.badgesModel;
    let parser = ClassUtils.getParserAs(event, HabboAchievementNotificationMessageParser);
    if (parser == null) return;
    let data = parser?.data ?? null;
    if (!(badgesModel == null || data == null)) {
      badgesModel.updateBadge(data.badgeCode, false, data.badgeId, data.ownerCount, data.badgeRarityId);
      badgesModel.removeBadge(data.removedBadgeCode);
      badgesModel.updateView();
    }
  }, "onAchievementReceived");
  onBadgeReceived = inventoryIncomingMessagesSetName((event) => {
    let badgesModel = this._inventory.badgesModel;
    let parser = ClassUtils.getParserAs(event, BadgeReceivedParser);
    if (parser != null) {
      if (!(badgesModel == null || parser == null)) {
        badgesModel.updateBadge(parser.badgeCode, false, parser.badgeId, parser.ownerCount, parser.badgeRarityId);
        badgesModel.updateView();
      }
    }
  }, "onBadgeReceived");
  onAchievementsScore = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementsScoreMessageParser);
    if (parser != null && parser != null) {
      this._inventory.localization?.registerParameter("achievements_score_description", "score", String(parser.score));
    }
  }, "onAchievementsScore");
  onCollectibles = inventoryIncomingMessagesSetName((event) => {
    let collectiblesModel = this._inventory.collectiblesModel;
    let parser = ClassUtils.getParserAs(event, TradeNftAssetInventoryMessageParser);
    if (parser == null || collectiblesModel == null || parser == null) return;
    let habboMap = new HabboMap();
    for (let asset of parser.items ?? []) habboMap.add(asset.assetId, asset);
    collectiblesModel.initCollectibles(habboMap);
  }, "onCollectibles");
  onTradeNfts = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, TradeNftAssetsMessageParser);
    if (parser == null) return;
    let collectiblesModel = this._inventory.collectiblesModel;
    if (parser == null || collectiblesModel == null) return;
    let myItemMap = this.parseNftTradeMap(parser.myItems ?? [], collectiblesModel);
    let theirItemMap = this.parseNftTradeMap(parser.theirItems ?? [], collectiblesModel);
    let tradingModel = this._inventory.tradingModel;
    tradingModel?.updateNftItems(myItemMap, theirItemMap, parser.myItems?.length ?? 0, parser.theirItems?.length ?? 0);
  }, "onTradeNfts");
  parseNftTradeMap(assets, collectiblesModel) {
    let habboMap = new HabboMap();
    for (let asset of assets ?? []) {
      let productCode = asset.productCode;
      let groupedItem = habboMap.getValue(productCode) ?? null;
      if (groupedItem == null) {
        groupedItem = new CollectibleGroupedItem(asset, [asset.assetId], collectiblesModel);
        habboMap.add(productCode, groupedItem);
        groupedItem.initializeImage();
      } else {
        groupedItem.addAssetId(asset.assetId);
      }
    }
    return habboMap;
  }
  onTradingOpen = inventoryIncomingMessagesSetName((event) => {
    let sessionData = this._inventory.sessionData;
    let roomSession = this._inventory.roomSession;
    if (sessionData == null || roomSession == null) return;
    this._inventory.toggleInventorySubPage(InventorySubCategory.TRADING);
    let tradingOpenEvent = event;
    let ownUserId = tradingOpenEvent.userID;
    let userData = roomSession.userDataManager.getUserData(ownUserId);
    if (userData == null) return;
    let ownUserName = userData.name;
    let ownUserCanTrade = tradingOpenEvent.userCanTrade;
    let otherUserId = tradingOpenEvent.otherUserID;
    let otherUserData = roomSession.userDataManager.getUserData(otherUserId);
    if (otherUserData == null) return;
    let otherUserName = otherUserData.name;
    let otherUserCanTrade = tradingOpenEvent.otherUserCanTrade;
    let isIncomingTrade = otherUserId === sessionData.userId;
    if (otherUserId === sessionData.userId) {
      let tempUserId = ownUserId;
      let tempUserName = ownUserName;
      let tempUserCanTrade = ownUserCanTrade;
      ownUserId = otherUserId;
      ownUserName = otherUserName;
      ownUserCanTrade = otherUserCanTrade;
      otherUserId = tempUserId;
      otherUserName = tempUserName;
      otherUserCanTrade = tempUserCanTrade;
    }
    this._inventory.tradingModel?.startTrading(
      ownUserId,
      ownUserName,
      ownUserCanTrade,
      otherUserId,
      otherUserName,
      otherUserCanTrade,
      isIncomingTrade,
    );
  }, "onTradingOpen");
  onTradeOpenFailed = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradeOpenFailed");
  onTradingClose = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingClose");
  onTradingCompleted = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingCompleted");
  onTradingAccept = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingAccept");
  onTradeSilverFee = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradeSilverFee");
  onTradeSilverSet = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradeSilverSet");
  onTradingConfirmation = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingConfirmation");
  onTradingItemList = inventoryIncomingMessagesSetName((event) => {
    let itemListEvent = event;
    let habboMap = new HabboMap();
    let secondUserItems = new HabboMap();
    let userId = this._inventory.sessionData?.userId ?? -1;
    let furniModel = this._inventory.furniModel;
    if (furniModel != null) {
      if (this._inventory.getBoolean("trading.warning.enabled") && itemListEvent.secondUserNumCredits > 0) {
        let creditGroupItem = furniModel.createCreditGroupItem(itemListEvent.secondUserNumCredits);
        secondUserItems.add(creditGroupItemTypeIdKey, creditGroupItem);
      }
      this.populateItemGroups(itemListEvent.firstUserItemArray ?? [], habboMap, itemListEvent.firstUserID === userId);
      this.populateItemGroups(
        itemListEvent.secondUserItemArray ?? [],
        secondUserItems,
        itemListEvent.secondUserID === userId,
      );
      this._inventory.tradingModel?.updateItemGroupMaps(itemListEvent, habboMap, secondUserItems);
    }
  }, "onTradingItemList");
  populateItemGroups(items, groupMap, isOwnItems) {
    let furniModel = this._inventory.furniModel;
    if (furniModel != null)
      for (let item of items) {
        let itemTypeId = item.itemTypeId;
        let category = item.category;
        let groupKey = item.itemType + String(itemTypeId);
        let isExternalImage = this.isFurniExternalImage(item.itemTypeId);
        if (!item.isGroupable || isExternalImage) {
          groupKey = `itemid${item.itemId}`;
        }
        if (item.category === FurniCategory.POSTER) {
          groupKey = `${itemTypeId}poster${item.stuffData.getLegacyString()}`;
        } else {
          if (item.category === FurniCategory.GUILD_FURNI) {
            groupKey = TradingModel.getGuildFurniType(itemTypeId, item.stuffData);
          }
        }
        let groupItem = item.isGroupable && !isExternalImage ? (groupMap.getValue(groupKey) ?? null) : null;
        if (groupItem == null) {
          groupItem = furniModel.createGroupItem(itemTypeId, category, item.stuffData);
          groupMap.add(groupKey, groupItem);
        }
        groupItem.push(new FurnitureItem(item));
      }
  }
  isFurniExternalImage(itemTypeId) {
    return !!this._inventory.getFurnitureData(itemTypeId, ProductTypeEnum.PRODUCT_TYPE_ITEM)?.isExternalImageType;
  }
  onTradingNotOpen = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingNotOpen");
  onTradingOtherNotAllowed = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingOtherNotAllowed");
  onTradingYouAreNotAllowed = inventoryIncomingMessagesSetName((event) => {
    this._inventory.tradingModel?.handleMessageEvent(event);
  }, "onTradingYouAreNotAllowed");
  onWiredTradeInitiate = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, WiredTradeInitiateMessageParser);
    if (parser == null || parser == null) return;
    let requirement = parser.requirement;
    if (requirement?.rules != null && requirement.rules.youGiveRule == null) {
      console.debug("Initiated a trade where the user gives nothing - not possible");
      return;
    }
    this._inventory.wiredTradingModel?.onWiredTradeInitiate(
      requirement,
      parser.showRequirementsImmediate,
      parser.overridePreviousTrade,
      parser.timeoutSeconds,
    );
  }, "onWiredTradeInitiate");
  onWiredTradeCancelled = inventoryIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, WiredTradeCancelledMessageParser);
    if (parser != null && parser != null) {
      this._inventory.wiredTradingModel?.tradeIsCancelled(parser.transactionFailureTypeId);
    }
  }, "onWiredTradeCancelled");
  onWiredTradeCompleted = inventoryIncomingMessagesSetName((event) => {
    this._inventory.wiredTradingModel?.tradeIsCompleted();
  }, "onWiredTradeCompleted");
  onWiredTradeItemsUpdate = inventoryIncomingMessagesSetName((event) => {
    let habboMap = new HabboMap();
    let secondUserItems = new HabboMap();
    let furniModel = this._inventory.furniModel;
    let parser = ClassUtils.getParserAs(event, WiredTradeItemsUpdateMessageParser);
    if (parser == null || furniModel == null || parser == null) return;
    let tradingItems = parser.tradingItems;
    if (tradingItems.secondUserNumCredits > 0) {
      let creditGroupItem = furniModel.createCreditGroupItem(tradingItems.secondUserNumCredits);
      secondUserItems.add(creditGroupItemTypeIdKey, creditGroupItem);
    }
    this.populateItemGroups(tradingItems.firstUserItemArray ?? [], habboMap, true);
    this.populateItemGroups(tradingItems.secondUserItemArray ?? [], secondUserItems, false);
    this._inventory.wiredTradingModel?.updateItemGroupMaps(
      tradingItems,
      habboMap,
      secondUserItems,
      parser.canAccept,
      parser.extra,
    );
  }, "onWiredTradeItemsUpdate");
  onPets = inventoryIncomingMessagesSetName((event) => {
    let petsModel = this._inventory.petsModel;
    let parser = ClassUtils.getParserAs(event, PetInventoryMessageParser);
    if (parser == null || petsModel == null || parser == null) return;
    if (this._petFragments == null) {
      this._petFragments = new Array(parser.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    habboMap.concatenate(parser.petListFragment);
    let pets = this.addMessageFragment(habboMap, parser.totalFragments, parser.fragmentNo, this._petFragments);
    if (pets != null) {
      petsModel.updatePets(pets);
      this._petFragments = null;
    }
  }, "onPets");
  onPetAdded = inventoryIncomingMessagesSetName((event) => {
    let petsModel = this._inventory.petsModel;
    let parser = ClassUtils.getParserAs(event, PetAddedToInventoryParser);
    if (parser != null) {
      if (!(petsModel == null || parser == null)) {
        if (parser.pet != null) {
          petsModel.addPet(parser.pet);
        }
        parser.openInventory();
      }
    }
  }, "onPetAdded");
  onPetRemoved = inventoryIncomingMessagesSetName((event) => {
    let petsModel = this._inventory.petsModel;
    let parser = ClassUtils.getParserAs(event, PetRemovedFromInventoryParser);
    if (parser != null) {
      if (!(petsModel == null || parser == null)) {
        petsModel.onPetRemovedFromInventory(parser.petId);
      }
    }
  }, "onPetRemoved");
  onBots = inventoryIncomingMessagesSetName((event) => {
    let botsModel = this._inventory.botsModel;
    let parser = ClassUtils.getParserAs(event, BotInventoryMessageParser);
    if (parser != null) {
      if (!(botsModel == null || parser == null)) {
        botsModel.updateItems(parser.items ?? new HabboMap());
        this._inventory.setInventoryCategoryInit(InventoryCategory.BOTS);
        botsModel.setListInitialized();
      }
    }
  }, "onBots");
  onBotRemoved = inventoryIncomingMessagesSetName((event) => {
    let botsModel = this._inventory.botsModel;
    let parser = ClassUtils.getParserAs(event, BotRemovedFromInventoryParser);
    if (parser != null) {
      if (!(botsModel == null || parser == null)) {
        botsModel.removeItem(parser.itemId);
      }
    }
  }, "onBotRemoved");
  onBotAdded = inventoryIncomingMessagesSetName((event) => {
    let botsModel = this._inventory.botsModel;
    let parser = ClassUtils.getParserAs(event, BotAddedToInventoryParser);
    if (parser != null) {
      if (!(botsModel == null || parser == null || botsModel.items.length >= this._inventory.botsMax)) {
        if (parser.item != null) {
          botsModel.addItem(parser.item);
        }
      }
    }
  }, "onBotAdded");
  onMarketplaceConfiguration = inventoryIncomingMessagesSetName((event) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let parser = ClassUtils.getParserAs(event, MarketplaceConfigurationParser);
    if (parser != null) {
      if (!(marketplaceModel == null || parser == null)) {
        marketplaceModel.isEnabled = parser.isEnabled;
        marketplaceModel.commission = parser.commission;
        marketplaceModel.tokenBatchPrice = parser.tokenBatchPrice;
        marketplaceModel.tokenBatchSize = parser.tokenBatchSize;
        marketplaceModel.offerMinPrice = parser.offerMinPrice;
        marketplaceModel.offerMaxPrice = parser.offerMaxPrice;
        marketplaceModel.expirationHours = parser.expirationHours;
        marketplaceModel.averagePricePeriod = parser.averagePricePeriod;
        marketplaceModel.sellingFeePercentage = parser.sellingFeePercentage;
        marketplaceModel.revenueLimit = parser.revenueLimit;
        marketplaceModel.halfTaxLimit = parser.halfTaxLimit;
        marketplaceModel.nftEnabled = parser.nftEnabled;
        marketplaceModel.nftOfferMinPrice = parser.nftOfferMinPrice;
        marketplaceModel.nftOfferMaxPrice = parser.nftOfferMaxPrice;
        marketplaceModel.nftExpirationMinutes = parser.nftExpirationMinutes;
        marketplaceModel.nftSellingFeePercentage = parser.nftSellingFeePercentage;
        marketplaceModel.nftHalfTaxLimit = parser.nftHalfTaxLimit;
        this._inventory.setInventoryCategoryInit(InventoryCategory.MARKETPLACE);
        this._inventory.furniModel?.updateView();
      }
    }
  }, "onMarketplaceConfiguration");
  onMarketplaceCanMakeOfferResult = inventoryIncomingMessagesSetName((event) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let parser = ClassUtils.getParserAs(event, MarketplaceCanMakeOfferResultParser);
    if (parser != null) {
      if (!(marketplaceModel == null || parser == null)) {
        marketplaceModel.proceedOfferMaking(parser.resultCode, parser.tokenCount);
      }
    }
  }, "onMarketplaceCanMakeOfferResult");
  onMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((event) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let parser = ClassUtils.getParserAs(event, MarketplaceMakeOfferResultParser);
    if (parser != null) {
      if (!(marketplaceModel == null || parser == null)) {
        marketplaceModel.endOfferMaking(parser.result);
      }
    }
  }, "onMarketplaceMakeOfferResult");
  onNftMarketplaceMakeOfferResult = inventoryIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    if (parser != null) {
      this._inventory.marketplaceModel?.endOfferMaking(parser.result);
    }
  }, "onNftMarketplaceMakeOfferResult");
  onNftMarketplaceItemStats = inventoryIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
  onMarketplaceItemStats = inventoryIncomingMessagesSetName((event) => {
    let marketplaceModel = this._inventory.marketplaceModel;
    let parser = ClassUtils.getParserAs(event, MarketplaceItemStatsParser);
    if (parser == null || marketplaceModel == null || parser == null) return;
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.averagePrice = parser.averagePrice;
    marketplaceItemStats.offerCount = parser.offerCount;
    marketplaceItemStats.historyLength = parser.historyLength;
    marketplaceItemStats.dayOffsets = parser.dayOffsets;
    marketplaceItemStats.averagePrices = parser.averagePrices;
    marketplaceItemStats.soldAmounts = parser.soldAmounts;
    marketplaceItemStats.furniCategoryId = parser.furniCategoryId;
    marketplaceItemStats.furniTypeId = parser.furniTypeId;
    marketplaceItemStats.lowestCurrentPrice = parser.lowestCurrentPrice;
    marketplaceItemStats.suggestedPrice = parser.suggestedPrice;
    marketplaceModel.setItemStats(marketplaceItemStats);
  }, "onMarketplaceItemStats");
  onNotEnoughCredits = inventoryIncomingMessagesSetName((event) => {
    this._inventory.marketplaceModel?.onNotEnoughCredits();
  }, "onNotEnoughCredits");
  onUserRights = inventoryIncomingMessagesSetName((event) => {
    if (this._inventory.isInventoryCategoryInit(InventoryCategory.MARKETPLACE)) {
      this._inventory.marketplaceModel?.requestInitialization();
    }
  }, "onUserRights");
  onFigureSetIds = inventoryIncomingMessagesSetName((event) => {
    this._inventory.updatePurchasedFigureSetIds(event.getParser().figureSetIds, event.getParser().boundFurnitureNames);
  }, "onFigureSetIds");
  onRoomEnter = inventoryIncomingMessagesSetName((event) => {
    if (this._inventory.getBoolean("effects.reactivate.on.room.entry")) {
      this._inventory.effectsModel?.reactivateLastEffect();
    }
    this._inventory.furniModel?.roomEntered();
  }, "onRoomEnter");
  onRoomLeft = inventoryIncomingMessagesSetName((event) => {
    this._inventory.closeView();
    this._inventory.furniModel?.roomLeft();
  }, "onRoomLeft");
  addMessageFragment(fragment, totalFragments, fragmentNo, fragments) {
    if (totalFragments === 1) return fragment;
    fragments[fragmentNo] = fragment;
    for (let fragmentPart of fragments) if (fragmentPart == null) return null;
    let habboMap = new HabboMap();
    for (let fragmentPart of fragments)
      if (fragmentPart != null) {
        habboMap.concatenate(fragmentPart);
        fragmentPart.dispose();
      }
    return habboMap;
  }
};
