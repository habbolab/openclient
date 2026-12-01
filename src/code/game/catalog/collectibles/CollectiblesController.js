var CollectiblesController = class extends Component {
  static {
    __name(this, "CollectiblesController");
  }
  _view = null;
  _rewardBoxView = null;
  _lastProductTypeId = -1;
  _lastItemTypeId = "";
  _sameProductCount = 0;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (e) => {
        this._avatarRenderManager = e;
      }),
      new ComponentDependency(new IIDHabboFreeFlowChat(), (e) => {
        this._freeFlowChat = e;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (e) => {
        this._notifications = e;
      }),
      new ComponentDependency(
        new IIDHabboInventory(),
        (e) => {
          this._inventory = e;
        },
        true,
        [
          {
            type: HabboInventoryCategoryInitializedEvent.HABBO_INVENTORY_CATEGORY_INITIALIZED,
            callback: __name((e) => this.onInventoryInitialize(e.category), "callback"),
          },
        ],
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this._purseUpdateListener ??= () => this.handlePurseUpdate();
    this._catalog?.events?.addEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this._purseUpdateListener);
    this.addMessageEvent(new RedeemNftLootBoxStateMessageEvent((e) => this.onRedeemLootBoxStateEvent(e)));
    this.addMessageEvent(new RedeemNftLootBoxResultMessageEvent((e) => this.onRedeemLootBoxResultEvent(e)));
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
  linkReceived(e) {
    let t = e.split("/");
    if (t.length >= 2 && t[1] === "open") {
      this.showCollectibleHub();
    }
  }
  send(e) {
    this._communicationManager?.connection?.send(e);
  }
  addMessageEvent(e) {
    this._communicationManager?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communicationManager?.removeHabboConnectionMessageEvent(e);
  }
  getProductType(e) {
    if (e == null) return "unknown";
    switch (e.productTypeId) {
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
  getProductName(e) {
    if (e == null) return "unknown";
    switch (e.productTypeId) {
      case ProductCategoryEnum.UNKNOWN:
        return "unknown";
      case ProductCategoryEnum.CLOTHING:
      case ProductCategoryEnum.FLOOR_ITEM:
        return (
          (this._sessionDataManager?.getFloorItemData(Number(e.itemTypeId)) ?? null)?.localizedName ??
          "(missing floor item)"
        );
      case ProductCategoryEnum.WALL_ITEM:
        return (
          (this._sessionDataManager?.getWallItemData(Number(e.itemTypeId)) ?? null)?.localizedName ??
          "(missing wall item)"
        );
      case ProductCategoryEnum.AVATAR_EFFECT:
        return this.localizationManager.getLocalization(`fx_${e.itemTypeId}`);
      case ProductCategoryEnum.BADGE:
        return this.localizationManager.getBadgeName(e.itemTypeId);
      case ProductCategoryEnum.PET:
        return this.localizationManager.getLocalization(`pet.type.${e.itemTypeId}`);
      case ProductCategoryEnum.CHAT_STYLE:
        return this.localizationManager.getLocalization("product.type.chatstyle");
      default:
        return "(missing)";
    }
  }
  previewIcon(e, t) {
    let r = t;
    if (r != null) {
      if (e == null) {
        r.setUnknownImage();
        return;
      }
      switch (e.productTypeId) {
        case ProductCategoryEnum.UNKNOWN:
          r.setUnknownImage();
          break;
        case ProductCategoryEnum.CLOTHING:
        case ProductCategoryEnum.FLOOR_ITEM: {
          let a = this._sessionDataManager?.getFloorItemData(Number(e.itemTypeId)) ?? null;
          if (a == null) {
            r.clearPreviewer();
            break;
          }
          r.imageResult = this._roomEngine?.getFurnitureIcon(a.id, t) ?? null;
          break;
        }
        case ProductCategoryEnum.WALL_ITEM: {
          let a = this._sessionDataManager?.getWallItemData(Number(e.itemTypeId)) ?? null;
          if (a == null) {
            r.clearPreviewer();
            break;
          }
          if (this.tempCategoryMapping("I", a.id) === 1) {
            r.imageResult = this._roomEngine?.getWallItemIcon(a.id, t) ?? null;
          } else {
            r.clearPreviewer();
          }
          break;
        }
        case ProductCategoryEnum.AVATAR_EFFECT:
          r.imageResult = { id: 0, data: this._catalog?.getPixelEffectIcon(Number(e.itemTypeId)) ?? null };
          break;
        case ProductCategoryEnum.BADGE:
          r.badgeResult = e.itemTypeId;
          break;
        case ProductCategoryEnum.PET:
          r.petResult = e.petFigureString;
          break;
        case ProductCategoryEnum.CHAT_STYLE:
          r.imageResult = {
            id: 0,
            data: this._freeFlowChat?.chatStyleLibrary?.getStyle(Number(e.itemTypeId))?.selectorPreview ?? null,
          };
          break;
        default:
          r.clearPreviewer();
          break;
      }
    }
  }
  previewImage(e, t) {
    let r = t;
    if (r != null) {
      if (e == null) {
        r.setUnknownImage();
        return;
      }
      if (!this.handlePreviewImageEasterEgg(e, r))
        switch (e.productTypeId) {
          case ProductCategoryEnum.UNKNOWN:
            r.setUnknownImage();
            break;
          case ProductCategoryEnum.CLOTHING:
            r.avatarResult =
              this._avatarRenderManager?.getFigureStringWithFigureIds(
                this._sessionDataManager?.figure ?? "",
                this._sessionDataManager?.gender ?? "",
                e.figureSetIds,
              ) ?? "";
            break;
          case ProductCategoryEnum.FLOOR_ITEM: {
            let a = this._sessionDataManager?.getFloorItemData(Number(e.itemTypeId)) ?? null;
            if (a == null) {
              r.clearPreviewer();
              break;
            }
            r.imageResult = this._roomEngine?.getFurnitureImage(a.id, new Vector3d(90, 0, 0), 64, t) ?? null;
            break;
          }
          case ProductCategoryEnum.WALL_ITEM: {
            let a = this._sessionDataManager?.getWallItemData(Number(e.itemTypeId)) ?? null;
            if (a == null) {
              r.clearPreviewer();
              break;
            }
            if (this.tempCategoryMapping("I", a.id) === 1) {
              r.imageResult = this._roomEngine?.getWallItemImage(a.id, new Vector3d(90), 64, t) ?? null;
            } else {
              r.clearPreviewer();
            }
            break;
          }
          case ProductCategoryEnum.BADGE:
            r.badgeResult = e.itemTypeId;
            break;
          case ProductCategoryEnum.PET:
            r.petResult = e.petFigureString;
            break;
          case ProductCategoryEnum.CHAT_STYLE:
            r.imageResult = { id: 0, data: this.createChatItemPreview(Number(e.itemTypeId)) };
            break;
          case ProductCategoryEnum.AVATAR_EFFECT:
            if (e.itemTypeId === "") {
              r.clearPreviewer();
              break;
            }
            r.setEffectResult?.(this._sessionDataManager?.figure ?? "", Number(e.itemTypeId));
            break;
          default:
            r.clearPreviewer();
            break;
        }
    }
  }
  onInventoryInitialize(e) {
    this._view?.mintInventoryListWidget?.onInventoryInitialize(e);
  }
  itemAddedToInventory(e, t, r) {
    this._view?.mintInventoryListWidget?.amountChangedForItem(InventoryCategory.FURNITURE, e, r);
  }
  itemRemovedFromInventory(e, t, r) {
    this._view?.mintInventoryListWidget?.amountChangedForItem(InventoryCategory.FURNITURE, e, r);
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
  onRedeemLootBoxStateEvent = __name((e) => {
    let t = ClassUtils.getParserAs(e, RedeemNftLootBoxStateMessageEventParser);
    if (t == null) return;
    let r = (this._sessionDataManager?.userId ?? -1) === t?.openerAvatarId;
    if (t?.start) return;
    let a = t?.reward != null ? new BaseItemWrapper(t.reward) : null;
    if (a == null) return;
    if (r) {
      this.showLootBoxReward(a);
      return;
    }
    let s = this.localizationManager.getLocalizationWithParams(
      "collectibles.reward_box.notif.desc",
      "",
      "name",
      this.localizationManager.getLocalization("generic.someone"),
      "item",
      this.getProductName(a),
    );
    this.notifications.addItem(s, NotificationType.NFT_OPENING, null, null, [
      a,
      t?.reward?.rarity,
      CollectibleRarity.getRarityColor(t?.reward?.rarity ?? ""),
    ]);
  }, "onRedeemLootBoxStateEvent");
  onRedeemLootBoxResultEvent = __name((e) => {
    let t = ClassUtils.getParserAs(e, RedeemNftLootBoxResultMessageEventParser);
    if (t != null) {
      if (t?.fail) {
        this.notifications.addItem(
          this.localizationManager.getLocalization("generic.error"),
          NotificationType.INFO,
          "icon_curator_stamp_large_png",
        );
      }
      if (t?.notInStarDustWallet) {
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
  handlePreviewImageEasterEgg(e, t) {
    if (e.productTypeId === this._lastProductTypeId && e.itemTypeId === this._lastItemTypeId) {
      this._sameProductCount += 1;
    } else {
      this._sameProductCount = 1;
    }
    this._lastProductTypeId = e.productTypeId;
    this._lastItemTypeId = e.itemTypeId;
    if (e.productTypeId !== ProductCategoryEnum.CHAT_STYLE) return false;
    let r = "";
    if (this._sameProductCount === 7) {
      r = "Evil Frank";
    }
    if (this._sameProductCount === 10) {
      r = "Bonne Blonde";
    }
    if (this._sameProductCount === 15) {
      r = "Furni fairy";
    }
    if (this._sameProductCount === 22) {
      r = "Wacky Wired";
    }
    if (this._sameProductCount === 35) {
      r = "Quacky duck";
    }
    if (this._sameProductCount === 70) {
      r = "Pixel poo";
    }
    if (this._sameProductCount === 100) {
      r = "Bobba filtered";
    }
    if (r === "") return false;
    let a = this.createChatItemPreview(Number(e.itemTypeId), r);
    if (a == null) return false;
    t.imageResult = { id: 0, data: a };
    let s = r.substring(0, 3);
    if (r.indexOf("red") === 8 && e.itemTypeId === "1020") {
      this.send(new ProgressTreasureHuntMessageComposer("wf15", `${s}${s}${s}${s}${s}`));
    }
    return true;
  }
  createChatItemPreview(e, t = null) {
    return this._freeFlowChat?.createPreviewBitmap(t ?? this._sessionDataManager?.userName ?? "", e) ?? null;
  }
  tempCategoryMapping(e, t) {
    return e === "S"
      ? 1
      : e === "I"
        ? t === 3001
          ? FurniCategory.WALL_PAPER
          : t === 3002
            ? FurniCategory.FLOOR
            : t === 4057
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
  showLootBoxReward(e) {
    if (this._windowManager != null) {
      if (this._rewardBoxView == null || this._rewardBoxView.disposed) {
        this._rewardBoxView = new CollectiblesRewardBoxView(this, this._windowManager);
        this._rewardBoxView.showReward(e, true);
        return;
      }
      this._rewardBoxView.showReward(e, false);
    }
  }
};
