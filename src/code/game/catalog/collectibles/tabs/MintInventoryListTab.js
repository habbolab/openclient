var MintInventoryListTab = class MintInventoryListTab {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("mintingContainer");
    this._inventoryItemGrid = this._previewWidgetWindow?.findChildByName("itemgrid_inventory");
    this._inventoryGridItemTemplate = this._inventoryItemGrid?.getGridItemAt(0);
    if (this._inventoryGridItemTemplate != null) {
      this._inventoryItemGrid?.removeGridItem(this._inventoryGridItemTemplate);
    }
    this._rotatingStar = this._previewWidgetWindow?.findChildByName("bg_star");
    this._loadingIcon = this._previewWidgetWindow?.findChildByName("loading_icon");
    this._previewer = new CollectibleProductPreviewer(
      this.productPreviewBitmap,
      null,
      null,
      null,
      this.avatarImageWidget,
      this.placeholderImage,
    );
    this._previewer.setPlaceholder();
    this.addMessageEvents();
    this.initializeData();
    this.updateReadyState(false);
    this._collectiblesController.registerUpdateReceiver(this, 1);
    this.createWalletButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickCreateWallet);
    this.moreInfoButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickMoreInfo);
    this.stampsPurchaseDropdown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectTokenOffer);
    this.stampBuyButton?.addEventListener(WindowMouseEvent.CLICK, this.onBuyStampsClicked);
    this.collectButton?.addEventListener(WindowMouseEvent.CLICK, this.onCollectClicked);
  }
  static {
    __name(this, "MintInventoryListTab");
  }
  static PROGRESS_BAR_UPDATE_THRESHOLD = 1e3;
  _messageEvents = null;
  _inventoryItemGrid;
  _previewWidgetWindow;
  _inventoryGridItemTemplate;
  _waitingForMintTokenCount = false;
  _waitingForMintableItemTypes = false;
  _waitingForMintingEnabled = false;
  _waitingForWallets = false;
  _waitingForFurniInventory = false;
  _isReady = false;
  _totalMintTokens = 0;
  _mintableProductItems = [];
  _mintingEnabled = false;
  _tokenOffers = [];
  _mintInProgress = false;
  _selectedItem = null;
  _previewer;
  _rotatingStar;
  _loadingIcon;
  _progressUpdateElapsed = 0;
  _items = [];
  _itemsPopulated = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get activeWallet() {
    return this._collectiblesView.activeWallet;
  }
  set activeWallet(e) {
    this._waitingForWallets = false;
    if (e != null) {
      this._waitingForMintTokenCount = true;
      this._collectiblesController.send(new GetCollectibleMintTokensMessageComposer(e));
    }
    this.updateReadyState(true);
    if (this.stampPurchasingContainer != null) {
      this.stampPurchasingContainer.visible = e != null;
    }
    if (this.noWalletContainer != null) {
      this.noWalletContainer.visible = e == null;
    }
  }
  onInventoryInitialize(event) {
    if (event === InventoryCategory.FURNITURE) {
      this._waitingForFurniInventory = false;
      this.updateReadyState(true);
    }
  }
  amountChangedForItem(e, t, r) {
    if (!(e !== InventoryCategory.FURNITURE || !this._isReady || this._items.length === 0))
      for (let a of this._items) {
        let item = a.item;
        if (((item.itemType === "i" && r) || (item.itemType === "s" && !r)) && item.itemTypeId === t) {
          let idsInInventory = this.getIdsInInventory(item);
          a.renderableItem.amount = idsInInventory.length;
          a.updateVisuals();
          if (a === this._selectedItem) {
            this.reloadPreview();
          }
          return;
        }
      }
  }
  selectItem(mintInventoryItemRenderer) {
    this._selectedItem?.deactivate();
    this._selectedItem = mintInventoryItemRenderer ?? null;
    if (this._selectedItem != null) {
      this._selectedItem.activate();
      this.initMintItemPreview();
    }
  }
  update(e) {
    if (!this._disposed) {
      if (this._isReady) {
        let t = 20 * (e / 1e3);
        if (this._rotatingStar != null) {
          this._rotatingStar.rotation += t;
          this._rotatingStar.rotation %= 360;
          this._rotatingStar.invalidate();
        }
        this.updateProgressBar(false, e);
      } else if (this._loadingIcon != null) {
        let t = 90 * (e / 1e3);
        this._loadingIcon.rotation += t;
        this._loadingIcon.rotation %= 360;
        this._loadingIcon.invalidate();
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.clearItems();
      this.removeMessageEvents();
      this._previewer.clearPreviewer();
      this._previewer.dispose();
      this._collectiblesController.removeUpdateReceiver(this);
      this.createWalletButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClickCreateWallet);
      this.moreInfoButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClickMoreInfo);
      this.stampsPurchaseDropdown?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectTokenOffer);
      this.stampBuyButton?.removeEventListener(WindowMouseEvent.CLICK, this.onBuyStampsClicked);
      this.collectButton?.removeEventListener(WindowMouseEvent.CLICK, this.onCollectClicked);
    }
  }
  addMessageEvents() {
    this._messageEvents = [
      new CollectibleMintTokenCountMessageEvent(this.onCollectibleMintTokensMessage),
      new CollectibleMintingEnabledMessageEvent(this.onCollectibleMintingEnabledMessage),
      new CollectableMintableItemTypesMessageEvent(this.onCollectableMintableItemTypesMessage),
      new CollectibleMintTokenOffersMessageEvent(this.onMintTokenOffersMessage),
      new CollectibleMintableItemResultMessageEvent(this.onMintItemResult),
    ];
    for (let e of this._messageEvents) this._collectiblesController.addMessageEvent(e);
  }
  updateReadyState(e) {
    let t =
      !this._waitingForWallets &&
      !this._waitingForFurniInventory &&
      !this._waitingForMintableItemTypes &&
      !this._waitingForMintingEnabled &&
      !this._waitingForMintTokenCount;
    if (t) {
      if (!this._isReady && !this._itemsPopulated) {
        this.populateItems(this._mintableProductItems);
      } else {
        if (e) {
          this.reloadPreview();
        }
      }
    }
    this._isReady = t;
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = this._isReady;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !this._isReady;
    }
  }
  onCollectibleMintTokensMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, CollectibleMintTokenCountMessageEventParser);
    if (t != null) {
      this._waitingForMintTokenCount = false;
      this._totalMintTokens = t?.totalTokens ?? 0;
      if (this.mintTokenBalanceText != null) {
        this.mintTokenBalanceText.caption = `${this._totalMintTokens}`;
      }
      this.updateReadyState(true);
    }
  }, "onCollectibleMintTokensMessage");
  onCollectibleMintingEnabledMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, CollectibleMintingEnabledMessageEventParser);
    if (t != null) {
      this._waitingForMintingEnabled = false;
      this._mintingEnabled = t?.enabled ?? false;
      this.updateReadyState(true);
    }
  }, "onCollectibleMintingEnabledMessage");
  onCollectableMintableItemTypesMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, CollectableMintableItemTypesMessageEventParser);
    if (t != null) {
      this._waitingForMintableItemTypes = false;
      this._mintableProductItems = t?.collectibleProductItems ?? [];
      this.updateReadyState(true);
    }
  }, "onCollectableMintableItemTypesMessage");
  onMintTokenOffersMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, CollectibleMintTokenOffersMessageEventParser);
    if (t == null) return;
    this._tokenOffers = t?.tokenOffers ?? [];
    let r = this._tokenOffers.map((a) => `${a.amountTokens}`);
    this.stampsPurchaseDropdown?.populateWithVector(r);
    if (r.length > 0 && this.stampsPurchaseDropdown != null) {
      this.stampsPurchaseDropdown.selection = 0;
      this.onSelectTokenOffer({});
    }
  }, "onMintTokenOffersMessage");
  onSelectTokenOffer = __name((e) => {
    let selectedTokenOffer = this.selectedTokenOffer;
    if (selectedTokenOffer != null) {
      if (this.silverCost != null) {
        this.silverCost.caption = `${selectedTokenOffer.silverPrice}`;
      }
      if (selectedTokenOffer.silverPrice <= this._collectiblesController.catalog.getPurse().silverBalance) {
        this.stampBuyButton?.enable();
      } else {
        this.stampBuyButton?.disable();
      }
    }
  }, "onSelectTokenOffer");
  get selectedTokenOffer() {
    let selection = this.stampsPurchaseDropdown?.selection ?? -1;
    return selection < 0 || selection >= this._tokenOffers.length ? null : (this._tokenOffers[selection] ?? null);
  }
  onBuyStampsClicked = __name((e) => {
    let selectedTokenOffer = this.selectedTokenOffer;
    let activeWallet = this._collectiblesView.activeWallet;
    if (selectedTokenOffer == null || activeWallet == null) return;
    let mintTokenPurchaseOffer = new MintTokenPurchaseOffer(selectedTokenOffer);
    this._collectiblesController.catalog.showPurchaseConfirmation(mintTokenPurchaseOffer, -1, activeWallet, 1, null);
  }, "onBuyStampsClicked");
  initializeData() {
    this._waitingForMintableItemTypes = true;
    this._collectiblesController.send(new GetCollectibleMintableItemTypesMessageComposer());
    this._waitingForMintingEnabled = true;
    this._collectiblesController.send(new GetCollectibleMintingEnabledMessageComposer());
    if (!this._collectiblesController.inventory.checkCategoryInitilization(InventoryCategory.FURNITURE)) {
      this._waitingForFurniInventory = true;
    }
    this._waitingForWallets = true;
    if (this._collectiblesView.walletsLoaded()) {
      this.activeWallet = this._collectiblesView.activeWallet;
    }
    this.stampBuyButton?.disable();
    this._collectiblesController.send(new GetMintTokenOffersMessageComposer());
  }
  populateItems(e) {
    for (let t of e) {
      let r = this._inventoryGridItemTemplate?.clone();
      if (r == null) continue;
      let mintInventoryItemRenderer = new MintInventoryItemRenderer(
        this._collectiblesController,
        t,
        r,
        this,
        this.getIdsInInventory(t).length,
      );
      this._inventoryItemGrid?.addGridItem(r);
      this._items.push(mintInventoryItemRenderer);
    }
    this._itemsPopulated = true;
    if (this._items.length > 0) {
      this._selectedItem = this._items[0];
      this._selectedItem.activate();
      this.initMintItemPreview();
    }
    if (this.previewWindow != null) {
      this.previewWindow.visible = this._items.length > 0;
    }
  }
  getIdsInInventory(collectiblesProductItem) {
    let t = false;
    if (collectiblesProductItem.itemType === "i") t = true;
    else if (collectiblesProductItem.itemType !== "s") return [];
    return (
      this._collectiblesController.inventory.getNonRentedInventoryIds(
        InventoryCategory.FURNITURE,
        collectiblesProductItem.itemTypeId,
        t,
      ) ?? []
    );
  }
  reloadPreview() {
    this.initMintItemPreview();
  }
  initMintItemPreview() {
    let selectedItem = this._selectedItem;
    if (selectedItem == null) return;
    this._previewer.clearPreviewer();
    this._collectiblesController.previewImage(selectedItem.renderableItem, this._previewer);
    if (this.productNameText != null) {
      this.productNameText.caption = this._collectiblesController.getProductName(selectedItem.renderableItem);
    }
    let renderableItem = selectedItem.renderableItem;
    let item = selectedItem.item;
    let a = this._collectiblesView.activeWallet == null;
    let s = renderableItem.amount === 0;
    let o = this._totalMintTokens < item.price;
    let d = this.isMintPeriodExpired();
    if (this.stampPricingText != null) {
      this.stampPricingText.caption = `${item.price}`;
    }
    if (this.noFurniNotification != null) {
      this.noFurniNotification.visible = s;
    }
    if (item.regionLocked) {
      if (this.mintLockedText != null) {
        this.mintLockedText.caption = this.localization.getLocalization("shop.minting.region_locked");
      }
      if (this.mintLockClosedImage != null) {
        this.mintLockClosedImage.visible = true;
      }
      if (this.mintLockOpenImage != null) {
        this.mintLockOpenImage.visible = false;
      }
    } else {
      if (this.mintLockedText != null) {
        this.mintLockedText.caption = this.localization.getLocalization("shop.minting.region_unlocked");
      }
      if (this.mintLockClosedImage != null) {
        this.mintLockClosedImage.visible = false;
      }
      if (this.mintLockOpenImage != null) {
        this.mintLockOpenImage.visible = true;
      }
    }
    this.updateProgressBar(true);
    if (a || s || o || d || !this._mintingEnabled || this._mintInProgress) {
      this.collectButton?.disable();
    } else {
      this.collectButton?.enable();
    }
  }
  onCollectClicked = __name((e) => {
    this.collectButton?.disable();
    let t = this._collectiblesController.windowManager.confirm(
      "${shop.minting.confirm.title}",
      "${shop.minting.confirm.description}",
      0,
      this.onCollectConfirmDialogConfirm,
    );
    if (t != null) {
      t.titleBarColor = 2763306;
    }
  }, "onCollectClicked");
  onCollectConfirmDialogConfirm = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      let activeWallet = this._collectiblesView.activeWallet;
      if (this._selectedItem == null || activeWallet == null) return;
      let idsInInventory = this.getIdsInInventory(this._selectedItem.item);
      if (idsInInventory.length === 0) return;
      this._mintInProgress = true;
      this._collectiblesController.send(new MintItemMessageComposer(idsInInventory[0], activeWallet));
    }
    this.reloadPreview();
  }, "onCollectConfirmDialogConfirm");
  onMintItemResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, CollectibleMintableItemResultMessageEventParser);
    if (t == null) return;
    let r = t?.mintResult === CollectibleMintableItemResultMessageEventParser.RESULT_SUCCESS;
    this._collectiblesController.catalog.events.dispatchEvent?.(
      new CatalogEvent(r ? CatalogEvent.COLLECTIBLES_MINT_SUCCESS : CatalogEvent.COLLECTIBLES_MINT_FAIL),
    );
    this._mintInProgress = false;
    this.reloadPreview();
  }, "onMintItemResult");
  updateProgressBar(e = true, t = 0) {
    this._progressUpdateElapsed += t;
    if (
      !(e || this._progressUpdateElapsed >= MintInventoryListTab.PROGRESS_BAR_UPDATE_THRESHOLD) ||
      this._selectedItem == null
    )
      return;
    this._progressUpdateElapsed = 0;
    let a = this._selectedItem.item.startTime * 1e3;
    let s = this._selectedItem.item.endTime * 1e3;
    if (a > 0 && s > 0) {
      let o = Date.now();
      let d = Math.max(0, s - o);
      let c = s - a;
      let f = Math.min(1, d / c);
      let l = f <= 0;
      f = Math.max(0, f);
      let width = this.completionProgressBarPadded?.width ?? 0;
      let _ = Math.floor(width * f);
      if (this.completionProgressBarTop != null) {
        this.completionProgressBarTop.width = _;
      }
      if (this.completionProgressBarBottom != null) {
        this.completionProgressBarBottom.width = _;
      }
      if (this.completionProgressBarText != null)
        if (l) {
          this.completionProgressBarText.caption = this.localization.getLocalizationWithParams(
            "shop.minting.time_ended",
            "",
          );
          this.collectButton?.disable();
        } else {
          let friendlyTime = FriendlyTime.getFriendlyTime(this.localization, d / 1e3);
          this.completionProgressBarText.caption = `${this.localization.getLocalizationWithParams("shop.minting.time_left", "")}: ${friendlyTime}`;
        }
    }
  }
  isMintPeriodExpired() {
    return this._selectedItem == null ? true : this._selectedItem.item.endTime * 1e3 < Date.now();
  }
  get localization() {
    return this._collectiblesController.localizationManager;
  }
  onClickCreateWallet = __name((e) => {
    HabboWebTools.openWebPageAndMinimizeClient(this._collectiblesController.getProperty("nft.wallet.create.url"));
  }, "onClickCreateWallet");
  onClickMoreInfo = __name((e) => {
    HabboWebTools.openWebPageAndMinimizeClient(
      this._collectiblesController.getProperty("web.settings.wallet.relativeUrl"),
    );
  }, "onClickMoreInfo");
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let e of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(e);
        e.dispose();
      }
      this._messageEvents = null;
    }
  }
  clearItems() {
    for (let e of this._items) e.dispose();
    this._items = [];
    this._inventoryItemGrid?.destroyGridItems();
    this._itemsPopulated = false;
  }
  get loadingContainer() {
    return this._previewWidgetWindow?.findChildByName("loading_contents");
  }
  get loadedContainer() {
    return this._previewWidgetWindow?.findChildByName("loaded_content");
  }
  get previewWindow() {
    return this._previewWidgetWindow?.findChildByName("preview_container");
  }
  get productPreviewBitmap() {
    return this._previewWidgetWindow?.findChildByName("product_preview");
  }
  get avatarImageWidget() {
    return this._previewWidgetWindow?.findChildByName("avatar_image_widget");
  }
  get productNameText() {
    return this._previewWidgetWindow?.findChildByName("preview_furni_name");
  }
  get placeholderImage() {
    return this._previewWidgetWindow?.findChildByName("placeholder_image");
  }
  get stampPricingText() {
    return this._previewWidgetWindow?.findChildByName("stamp_pricing");
  }
  get collectButton() {
    return this._previewWidgetWindow?.findChildByName("collect_button");
  }
  get noFurniNotification() {
    return this._previewWidgetWindow?.findChildByName("no_furni_notify");
  }
  get mintLockedText() {
    return this._previewWidgetWindow?.findChildByName("mint_lock_text");
  }
  get mintLockOpenImage() {
    return this._previewWidgetWindow?.findChildByName("mint_lock_open_icon");
  }
  get mintLockClosedImage() {
    return this._previewWidgetWindow?.findChildByName("mint_lock_closed_icon");
  }
  get completionProgressBarPadded() {
    return this._previewWidgetWindow?.findChildByName("progress_padded_bar");
  }
  get completionProgressBarTop() {
    return this._previewWidgetWindow?.findChildByName("progress_bar_top");
  }
  get completionProgressBarBottom() {
    return this._previewWidgetWindow?.findChildByName("progress_bar_bottom");
  }
  get completionProgressBarText() {
    return this._previewWidgetWindow?.findChildByName("progress_bar_text");
  }
  get stampPurchasingContainer() {
    return this._previewWidgetWindow?.findChildByName("stamp_purchasing_container");
  }
  get noWalletContainer() {
    return this._previewWidgetWindow?.findChildByName("no_wallet_container");
  }
  get createWalletButton() {
    return this._previewWidgetWindow?.findChildByName("create_wallet_button");
  }
  get moreInfoButton() {
    return this._previewWidgetWindow?.findChildByName("more_info_button");
  }
  get mintTokenBalanceText() {
    return this._previewWidgetWindow?.findChildByName("mint_token_balance");
  }
  get silverCost() {
    return this._previewWidgetWindow?.findChildByName("silver_cost_text");
  }
  get stampBuyButton() {
    return this._previewWidgetWindow?.findChildByName("silver_buy_button");
  }
  get stampsPurchaseDropdown() {
    return this._previewWidgetWindow?.findChildByName("stamps_purchase_dropdown");
  }
};
