var CollectiblesController = class extends Component {
  static {
    __name(this, "CollectiblesController");
  }
  _view = null;
  _rewardBoxView = null;
  _lastProductTypeId = -1;
  _lastItemTypeId = "";
  _sameProductCount = 0;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarRenderManager) => {
        this._avatarRenderManager = avatarRenderManager;
      }),
      new ComponentDependency(new IIDHabboFreeFlowChat(), (freeFlowChat) => {
        this._freeFlowChat = freeFlowChat;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(
        new IIDHabboInventory(),
        (inventory) => {
          this._inventory = inventory;
        },
        true,
        [
          {
            type: HabboInventoryCategoryInitializedEvent.HABBO_INVENTORY_CATEGORY_INITIALIZED,
            callback: __name((event) => this.onInventoryInitialize(event.category), "callback"),
          },
        ],
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this._purseUpdateListener ??= () => this.handlePurseUpdate();
    this._catalog?.events?.addEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this._purseUpdateListener);
    this.addMessageEvent(new RedeemNftLootBoxStateMessageEvent((event) => this.onRedeemLootBoxStateEvent(event)));
    this.addMessageEvent(new RedeemNftLootBoxResultMessageEvent((event) => this.onRedeemLootBoxResultEvent(event)));
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      this._catalog?.events?.removeEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this._purseUpdateListener);
      this._rewardBoxView?.dispose();
      this._rewardBoxView = null;
      this._view?.dispose();
      this._view = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._sessionDataManager = null;
      this._avatarRenderManager = null;
      this._windowManager = null;
      this._freeFlowChat = null;
      this._inventory = null;
      this._notifications = null;
      this._roomEngine = null;
      this._catalog = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "collectibles/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length >= 2 && parts[1] === "open") {
      this.showCollectibleHub();
    }
  }
  send(messageComposer) {
    this._communicationManager?.connection?.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    this._communicationManager?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  getProductType(productDisplayInfo) {
    if (productDisplayInfo == null) return "unknown";
    switch (productDisplayInfo.productTypeId) {
      case ProductCategoryEnum.FLOOR_ITEM:
        return this.localizationManager.getLocalization("product.type.room");
      case ProductCategoryEnum.WALL_ITEM:
        return this.localizationManager.getLocalization("product.type.wall");
      case ProductCategoryEnum.CLOTHING:
        return this.localizationManager.getLocalization("product.type.clothing");
      case ProductCategoryEnum.CHAT_STYLE:
        return this.localizationManager.getLocalization("product.type.chatstyle");
      case ProductCategoryEnum.BADGE:
        return this.localizationManager.getLocalization("product.type.badge");
      case ProductCategoryEnum.AVATAR_EFFECT:
        return this.localizationManager.getLocalization("product.type.effect");
      case ProductCategoryEnum.PET:
        return this.localizationManager.getLocalization("product.type.pets");
      default:
        return "Unknown";
    }
  }
  getProductName(productDisplayInfo) {
    if (productDisplayInfo == null) return "unknown";
    switch (productDisplayInfo.productTypeId) {
      case ProductCategoryEnum.UNKNOWN:
        return "unknown";
      case ProductCategoryEnum.CLOTHING:
      case ProductCategoryEnum.FLOOR_ITEM:
        return (
          (this._sessionDataManager?.getFloorItemData(Number(productDisplayInfo.itemTypeId)) ?? null)?.localizedName ??
          "(missing floor item)"
        );
      case ProductCategoryEnum.WALL_ITEM:
        return (
          (this._sessionDataManager?.getWallItemData(Number(productDisplayInfo.itemTypeId)) ?? null)?.localizedName ??
          "(missing wall item)"
        );
      case ProductCategoryEnum.AVATAR_EFFECT:
        return this.localizationManager.getLocalization(`fx_${productDisplayInfo.itemTypeId}`);
      case ProductCategoryEnum.BADGE:
        return this.localizationManager.getBadgeName(productDisplayInfo.itemTypeId);
      case ProductCategoryEnum.PET:
        return this.localizationManager.getLocalization(`pet.type.${productDisplayInfo.itemTypeId}`);
      case ProductCategoryEnum.CHAT_STYLE:
        return this.localizationManager.getLocalization("product.type.chatstyle");
      default:
        return "(missing)";
    }
  }
  previewIcon(productDisplayInfo, unknownIHabboCatalogCollectibles1) {
    let previewer = unknownIHabboCatalogCollectibles1;
    if (previewer != null) {
      if (productDisplayInfo == null) {
        previewer.setUnknownImage();
        return;
      }
      switch (productDisplayInfo.productTypeId) {
        case ProductCategoryEnum.UNKNOWN:
          previewer.setUnknownImage();
          break;
        case ProductCategoryEnum.CLOTHING:
        case ProductCategoryEnum.FLOOR_ITEM: {
          let floorItemData = this._sessionDataManager?.getFloorItemData(Number(productDisplayInfo.itemTypeId)) ?? null;
          if (floorItemData == null) {
            previewer.clearPreviewer();
            break;
          }
          previewer.imageResult =
            this._roomEngine?.getFurnitureIcon(floorItemData.id, unknownIHabboCatalogCollectibles1) ?? null;
          break;
        }
        case ProductCategoryEnum.WALL_ITEM: {
          let wallItemData = this._sessionDataManager?.getWallItemData(Number(productDisplayInfo.itemTypeId)) ?? null;
          if (wallItemData == null) {
            previewer.clearPreviewer();
            break;
          }
          if (this.tempCategoryMapping("I", wallItemData.id) === 1) {
            previewer.imageResult =
              this._roomEngine?.getWallItemIcon(wallItemData.id, unknownIHabboCatalogCollectibles1) ?? null;
          } else {
            previewer.clearPreviewer();
          }
          break;
        }
        case ProductCategoryEnum.AVATAR_EFFECT:
          previewer.imageResult = {
            id: 0,
            data: this._catalog?.getPixelEffectIcon(Number(productDisplayInfo.itemTypeId)) ?? null,
          };
          break;
        case ProductCategoryEnum.BADGE:
          previewer.badgeResult = productDisplayInfo.itemTypeId;
          break;
        case ProductCategoryEnum.PET:
          previewer.petResult = productDisplayInfo.petFigureString;
          break;
        case ProductCategoryEnum.CHAT_STYLE:
          previewer.imageResult = {
            id: 0,
            data:
              this._freeFlowChat?.chatStyleLibrary?.getStyle(Number(productDisplayInfo.itemTypeId))?.selectorPreview ??
              null,
          };
          break;
        default:
          previewer.clearPreviewer();
          break;
      }
    }
  }
  previewImage(productDisplayInfo, unknownIHabboCatalogCollectibles1) {
    let previewer = unknownIHabboCatalogCollectibles1;
    if (previewer != null) {
      if (productDisplayInfo == null) {
        previewer.setUnknownImage();
        return;
      }
      if (!this.handlePreviewImageEasterEgg(productDisplayInfo, previewer))
        switch (productDisplayInfo.productTypeId) {
          case ProductCategoryEnum.UNKNOWN:
            previewer.setUnknownImage();
            break;
          case ProductCategoryEnum.CLOTHING:
            previewer.avatarResult =
              this._avatarRenderManager?.getFigureStringWithFigureIds(
                this._sessionDataManager?.figure ?? "",
                this._sessionDataManager?.gender ?? "",
                productDisplayInfo.figureSetIds,
              ) ?? "";
            break;
          case ProductCategoryEnum.FLOOR_ITEM: {
            let floorItemData =
              this._sessionDataManager?.getFloorItemData(Number(productDisplayInfo.itemTypeId)) ?? null;
            if (floorItemData == null) {
              previewer.clearPreviewer();
              break;
            }
            previewer.imageResult =
              this._roomEngine?.getFurnitureImage(
                floorItemData.id,
                new Vector3d(90, 0, 0),
                64,
                unknownIHabboCatalogCollectibles1,
              ) ?? null;
            break;
          }
          case ProductCategoryEnum.WALL_ITEM: {
            let wallItemData = this._sessionDataManager?.getWallItemData(Number(productDisplayInfo.itemTypeId)) ?? null;
            if (wallItemData == null) {
              previewer.clearPreviewer();
              break;
            }
            if (this.tempCategoryMapping("I", wallItemData.id) === 1) {
              previewer.imageResult =
                this._roomEngine?.getWallItemImage(
                  wallItemData.id,
                  new Vector3d(90),
                  64,
                  unknownIHabboCatalogCollectibles1,
                ) ?? null;
            } else {
              previewer.clearPreviewer();
            }
            break;
          }
          case ProductCategoryEnum.BADGE:
            previewer.badgeResult = productDisplayInfo.itemTypeId;
            break;
          case ProductCategoryEnum.PET:
            previewer.petResult = productDisplayInfo.petFigureString;
            break;
          case ProductCategoryEnum.CHAT_STYLE:
            previewer.imageResult = { id: 0, data: this.createChatItemPreview(Number(productDisplayInfo.itemTypeId)) };
            break;
          case ProductCategoryEnum.AVATAR_EFFECT:
            if (productDisplayInfo.itemTypeId === "") {
              previewer.clearPreviewer();
              break;
            }
            previewer.setEffectResult?.(this._sessionDataManager?.figure ?? "", Number(productDisplayInfo.itemTypeId));
            break;
          default:
            previewer.clearPreviewer();
            break;
        }
    }
  }
  onInventoryInitialize(inventoryCategoryInitializeEvent) {
    this._view?.mintInventoryListWidget?.onInventoryInitialize(inventoryCategoryInitializeEvent);
  }
  itemAddedToInventory(itemTypeId, itemId, isWallItem) {
    this._view?.mintInventoryListWidget?.amountChangedForItem(InventoryCategory.FURNITURE, itemTypeId, isWallItem);
  }
  itemRemovedFromInventory(itemTypeId, itemId, isWallItem) {
    this._view?.mintInventoryListWidget?.amountChangedForItem(InventoryCategory.FURNITURE, itemTypeId, isWallItem);
  }
  get catalog() {
    if (this._catalog == null) throw new Error("CollectiblesController catalog is not available.");
    return this._catalog;
  }
  get localizationManager() {
    if (this._localizationManager == null)
      throw new Error("CollectiblesController localizationManager is not available.");
    return this._localizationManager;
  }
  get avatarRenderManager_() {
    if (this._avatarRenderManager == null)
      throw new Error("CollectiblesController avatarRenderManager is not available.");
    return this._avatarRenderManager;
  }
  get inventory() {
    if (this._inventory == null) throw new Error("CollectiblesController inventory is not available.");
    return this._inventory;
  }
  get notifications() {
    if (this._notifications == null) throw new Error("CollectiblesController notifications is not available.");
    return this._notifications;
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("CollectiblesController windowManager is not available.");
    return this._windowManager;
  }
  handlePurseUpdate() {
    this.updateView();
  }
  onRedeemLootBoxStateEvent = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RedeemNftLootBoxStateMessageEventParser);
    if (parser == null) return;
    let isOpener = (this._sessionDataManager?.userId ?? -1) === parser?.openerAvatarId;
    if (parser?.start) return;
    let rewardWrapper = parser?.reward != null ? new BaseItemWrapper(parser.reward) : null;
    if (rewardWrapper == null) return;
    if (isOpener) {
      this.showLootBoxReward(rewardWrapper);
      return;
    }
    let localizationWithParams = this.localizationManager.getLocalizationWithParams(
      "collectibles.reward_box.notif.desc",
      "",
      "name",
      this.localizationManager.getLocalization("generic.someone"),
      "item",
      this.getProductName(rewardWrapper),
    );
    this.notifications.addItem(localizationWithParams, NotificationType.NFT_OPENING, null, null, [
      rewardWrapper,
      parser?.reward?.rarity,
      CollectibleRarity.getRarityColor(parser?.reward?.rarity ?? ""),
    ]);
  }, "onRedeemLootBoxStateEvent");
  onRedeemLootBoxResultEvent = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RedeemNftLootBoxResultMessageEventParser);
    if (parser != null) {
      if (parser?.fail) {
        this.notifications.addItem(
          this.localizationManager.getLocalization("generic.error"),
          NotificationType.INFO,
          "icon_curator_stamp_large_png",
        );
      }
      if (parser?.notInStarDustWallet) {
        this.notifications.addItem(
          this.localizationManager.getLocalization("collectibles.reward_box.wrong_wallet"),
          NotificationType.INFO,
          "icon_curator_stamp_large_png",
        );
      }
    }
  }, "onRedeemLootBoxResultEvent");
  updateView() {
    if (this._view != null && this._catalog != null) {
      this._view.updateBalances(this._catalog.getPurse());
    }
  }
  handlePreviewImageEasterEgg(productDisplayInfo, unknownIHabboCatalogCollectibles1) {
    if (
      productDisplayInfo.productTypeId === this._lastProductTypeId &&
      productDisplayInfo.itemTypeId === this._lastItemTypeId
    ) {
      this._sameProductCount += 1;
    } else {
      this._sameProductCount = 1;
    }
    this._lastProductTypeId = productDisplayInfo.productTypeId;
    this._lastItemTypeId = productDisplayInfo.itemTypeId;
    if (productDisplayInfo.productTypeId !== ProductCategoryEnum.CHAT_STYLE) return false;
    let previewName = "";
    if (this._sameProductCount === 7) {
      previewName = "Evil Frank";
    }
    if (this._sameProductCount === 10) {
      previewName = "Bonne Blonde";
    }
    if (this._sameProductCount === 15) {
      previewName = "Furni fairy";
    }
    if (this._sameProductCount === 22) {
      previewName = "Wacky Wired";
    }
    if (this._sameProductCount === 35) {
      previewName = "Quacky duck";
    }
    if (this._sameProductCount === 70) {
      previewName = "Pixel poo";
    }
    if (this._sameProductCount === 100) {
      previewName = "Bobba filtered";
    }
    if (previewName === "") return false;
    let chatItemPreview = this.createChatItemPreview(Number(productDisplayInfo.itemTypeId), previewName);
    if (chatItemPreview == null) return false;
    unknownIHabboCatalogCollectibles1.imageResult = { id: 0, data: chatItemPreview };
    let namePrefix = previewName.substring(0, 3);
    if (previewName.indexOf("red") === 8 && productDisplayInfo.itemTypeId === "1020") {
      this.send(
        new ProgressTreasureHuntMessageComposer(
          "wf15",
          `${namePrefix}${namePrefix}${namePrefix}${namePrefix}${namePrefix}`,
        ),
      );
    }
    return true;
  }
  createChatItemPreview(chatStyleId, userName = null) {
    return (
      this._freeFlowChat?.createPreviewBitmap(userName ?? this._sessionDataManager?.userName ?? "", chatStyleId) ?? null
    );
  }
  tempCategoryMapping(categoryType, typeId) {
    return categoryType === "S"
      ? 1
      : categoryType === "I"
        ? typeId === 3001
          ? FurniCategory.WALL_PAPER
          : typeId === 3002
            ? FurniCategory.FLOOR
            : typeId === 4057
              ? FurniCategory.LANDSCAPE
              : 1
        : 1;
  }
  showCollectibleHub() {
    if (this._windowManager != null) {
      if (this._view == null || this._view.disposed) {
        this._view = new CollectiblesView(this, this._windowManager);
        this.updateView();
        return;
      }
      this._view.showWindow();
    }
  }
  showLootBoxReward(baseItemWrapper) {
    if (this._windowManager != null) {
      if (this._rewardBoxView == null || this._rewardBoxView.disposed) {
        this._rewardBoxView = new CollectiblesRewardBoxView(this, this._windowManager);
        this._rewardBoxView.showReward(baseItemWrapper, true);
        return;
      }
      this._rewardBoxView.showReward(baseItemWrapper, false);
    }
  }
};
