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
  set activeWallet(walletAddress) {
    this._waitingForWallets = false;
    if (walletAddress != null) {
      this._waitingForMintTokenCount = true;
      this._collectiblesController.send(new GetCollectibleMintTokensMessageComposer(walletAddress));
    }
    this.updateReadyState(true);
    if (this.stampPurchasingContainer != null) {
      this.stampPurchasingContainer.visible = walletAddress != null;
    }
    if (this.noWalletContainer != null) {
      this.noWalletContainer.visible = walletAddress == null;
    }
  }
  onInventoryInitialize(event) {
    if (event === InventoryCategory.FURNITURE) {
      this._waitingForFurniInventory = false;
      this.updateReadyState(true);
    }
  }
  amountChangedForItem(category, itemTypeId, isWallItem) {
    if (!(category !== InventoryCategory.FURNITURE || !this._isReady || this._items.length === 0))
      for (let itemRenderer of this._items) {
        let item = itemRenderer.item;
        if (
          ((item.itemType === "i" && isWallItem) || (item.itemType === "s" && !isWallItem)) &&
          item.itemTypeId === itemTypeId
        ) {
          let idsInInventory = this.getIdsInInventory(item);
          itemRenderer.renderableItem.amount = idsInInventory.length;
          itemRenderer.updateVisuals();
          if (itemRenderer === this._selectedItem) {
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
  update(deltaTime) {
    if (!this._disposed) {
      if (this._isReady) {
        let rotationDelta = 20 * (deltaTime / 1e3);
        if (this._rotatingStar != null) {
          this._rotatingStar.rotation += rotationDelta;
          this._rotatingStar.rotation %= 360;
          this._rotatingStar.invalidate();
        }
        this.updateProgressBar(false, deltaTime);
      } else if (this._loadingIcon != null) {
        let rotationDelta = 90 * (deltaTime / 1e3);
        this._loadingIcon.rotation += rotationDelta;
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
    for (let messageEvent of this._messageEvents) this._collectiblesController.addMessageEvent(messageEvent);
  }
  updateReadyState(reloadPreview) {
    let isLoaded =
      !this._waitingForWallets &&
      !this._waitingForFurniInventory &&
      !this._waitingForMintableItemTypes &&
      !this._waitingForMintingEnabled &&
      !this._waitingForMintTokenCount;
    if (isLoaded) {
      if (!this._isReady && !this._itemsPopulated) {
        this.populateItems(this._mintableProductItems);
      } else {
        if (reloadPreview) {
          this.reloadPreview();
        }
      }
    }
    this._isReady = isLoaded;
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = this._isReady;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !this._isReady;
    }
  }
  onCollectibleMintTokensMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CollectibleMintTokenCountMessageEventParser);
    if (parser != null) {
      this._waitingForMintTokenCount = false;
      this._totalMintTokens = parser?.totalTokens ?? 0;
      if (this.mintTokenBalanceText != null) {
        this.mintTokenBalanceText.caption = `${this._totalMintTokens}`;
      }
      this.updateReadyState(true);
    }
  }, "onCollectibleMintTokensMessage");
  onCollectibleMintingEnabledMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CollectibleMintingEnabledMessageEventParser);
    if (parser != null) {
      this._waitingForMintingEnabled = false;
      this._mintingEnabled = parser?.enabled ?? false;
      this.updateReadyState(true);
    }
  }, "onCollectibleMintingEnabledMessage");
  onCollectableMintableItemTypesMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CollectableMintableItemTypesMessageEventParser);
    if (parser != null) {
      this._waitingForMintableItemTypes = false;
      this._mintableProductItems = parser?.collectibleProductItems ?? [];
      this.updateReadyState(true);
    }
  }, "onCollectableMintableItemTypesMessage");
  onMintTokenOffersMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CollectibleMintTokenOffersMessageEventParser);
    if (parser == null) return;
    this._tokenOffers = parser?.tokenOffers ?? [];
    let tokenAmounts = this._tokenOffers.map((tokenOffer) => `${tokenOffer.amountTokens}`);
    this.stampsPurchaseDropdown?.populateWithVector(tokenAmounts);
    if (tokenAmounts.length > 0 && this.stampsPurchaseDropdown != null) {
      this.stampsPurchaseDropdown.selection = 0;
      this.onSelectTokenOffer({});
    }
  }, "onMintTokenOffersMessage");
  onSelectTokenOffer = __name((event) => {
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
  onBuyStampsClicked = __name((event) => {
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
  populateItems(mintableItems) {
    for (let item of mintableItems) {
      let gridItem = this._inventoryGridItemTemplate?.clone();
      if (gridItem == null) continue;
      let mintInventoryItemRenderer = new MintInventoryItemRenderer(
        this._collectiblesController,
        item,
        gridItem,
        this,
        this.getIdsInInventory(item).length,
      );
      this._inventoryItemGrid?.addGridItem(gridItem);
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
    let isWallItem = false;
    if (collectiblesProductItem.itemType === "i") isWallItem = true;
    else if (collectiblesProductItem.itemType !== "s") return [];
    return (
      this._collectiblesController.inventory.getNonRentedInventoryIds(
        InventoryCategory.FURNITURE,
        collectiblesProductItem.itemTypeId,
        isWallItem,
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
    let hasNoWallet = this._collectiblesView.activeWallet == null;
    let hasNoFurni = renderableItem.amount === 0;
    let notEnoughTokens = this._totalMintTokens < item.price;
    let isPeriodExpired = this.isMintPeriodExpired();
    if (this.stampPricingText != null) {
      this.stampPricingText.caption = `${item.price}`;
    }
    if (this.noFurniNotification != null) {
      this.noFurniNotification.visible = hasNoFurni;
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
    if (
      hasNoWallet ||
      hasNoFurni ||
      notEnoughTokens ||
      isPeriodExpired ||
      !this._mintingEnabled ||
      this._mintInProgress
    ) {
      this.collectButton?.disable();
    } else {
      this.collectButton?.enable();
    }
  }
  onCollectClicked = __name((event) => {
    this.collectButton?.disable();
    let confirmDialog = this._collectiblesController.windowManager.confirm(
      "${shop.minting.confirm.title}",
      "${shop.minting.confirm.description}",
      0,
      this.onCollectConfirmDialogConfirm,
    );
    if (confirmDialog != null) {
      confirmDialog.titleBarColor = 2763306;
    }
  }, "onCollectClicked");
  onCollectConfirmDialogConfirm = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      let activeWallet = this._collectiblesView.activeWallet;
      if (this._selectedItem == null || activeWallet == null) return;
      let idsInInventory = this.getIdsInInventory(this._selectedItem.item);
      if (idsInInventory.length === 0) return;
      this._mintInProgress = true;
      this._collectiblesController.send(new MintItemMessageComposer(idsInInventory[0], activeWallet));
    }
    this.reloadPreview();
  }, "onCollectConfirmDialogConfirm");
  onMintItemResult = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CollectibleMintableItemResultMessageEventParser);
    if (parser == null) return;
    let isSuccess = parser?.mintResult === CollectibleMintableItemResultMessageEventParser.RESULT_SUCCESS;
    this._collectiblesController.catalog.events.dispatchEvent?.(
      new CatalogEvent(isSuccess ? CatalogEvent.COLLECTIBLES_MINT_SUCCESS : CatalogEvent.COLLECTIBLES_MINT_FAIL),
    );
    this._mintInProgress = false;
    this.reloadPreview();
  }, "onMintItemResult");
  updateProgressBar(force = true, deltaTime = 0) {
    this._progressUpdateElapsed += deltaTime;
    if (
      !(force || this._progressUpdateElapsed >= MintInventoryListTab.PROGRESS_BAR_UPDATE_THRESHOLD) ||
      this._selectedItem == null
    )
      return;
    this._progressUpdateElapsed = 0;
    let startTime = this._selectedItem.item.startTime * 1e3;
    let endTime = this._selectedItem.item.endTime * 1e3;
    if (startTime > 0 && endTime > 0) {
      let now = Date.now();
      let remaining = Math.max(0, endTime - now);
      let duration = endTime - startTime;
      let remainingRatio = Math.min(1, remaining / duration);
      let hasEnded = remainingRatio <= 0;
      remainingRatio = Math.max(0, remainingRatio);
      let width = this.completionProgressBarPadded?.width ?? 0;
      let fillWidth = Math.floor(width * remainingRatio);
      if (this.completionProgressBarTop != null) {
        this.completionProgressBarTop.width = fillWidth;
      }
      if (this.completionProgressBarBottom != null) {
        this.completionProgressBarBottom.width = fillWidth;
      }
      if (this.completionProgressBarText != null)
        if (hasEnded) {
          this.completionProgressBarText.caption = this.localization.getLocalizationWithParams(
            "shop.minting.time_ended",
            "",
          );
          this.collectButton?.disable();
        } else {
          let friendlyTime = FriendlyTime.getFriendlyTime(this.localization, remaining / 1e3);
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
  onClickCreateWallet = __name((event) => {
    HabboWebTools.openWebPageAndMinimizeClient(this._collectiblesController.getProperty("nft.wallet.create.url"));
  }, "onClickCreateWallet");
  onClickMoreInfo = __name((event) => {
    HabboWebTools.openWebPageAndMinimizeClient(
      this._collectiblesController.getProperty("web.settings.wallet.relativeUrl"),
    );
  }, "onClickMoreInfo");
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let messageEvent of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = null;
    }
  }
  clearItems() {
    for (let itemRenderer of this._items) itemRenderer.dispose();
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
