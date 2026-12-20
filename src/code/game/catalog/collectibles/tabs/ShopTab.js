var ShopTab = class ShopTab {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("shopContainer");
    this._navigationList = this._previewWidgetWindow?.findChildByName("navigationList");
    this._navigationItemTemplate =
      this._navigationList?.removeListItem(this._navigationList.getListItemByName("item_template")) ?? null;
    this._shopItemGrid = this._previewWidgetWindow?.findChildByName("itemgrid_shop");
    this._gridItemTemplate = this._shopItemGrid?.getGridItemAt(0);
    this._shopItemGrid?.removeGridItems();
    this._previewer = new CollectibleProductPreviewer(
      this.productPreviewBitmap,
      this.badgeImageWidget,
      this.petImageWidget,
      this.unknownImageWindow,
      this.avatarImageWidget,
      this.placeholderImage,
      this.effectImageWidget,
      this.controller.avatarRenderManager_,
    );
    this._previewer.setPlaceholder();
    this.setReady(false);
    this.addMessageEvents();
    this.requestNftStoreOffers();
    this.buyButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickBuy);
    this._rotatingStar = this._previewWidgetWindow?.findChildByName("bg_star");
    this._loadingIcon = this._previewWidgetWindow?.findChildByName("loading_icon");
    this.controller.registerUpdateReceiver(this, 1);
  }
  static {
    __name(this, "ShopTab");
  }
  static BG_STAR_ROTATE_SPEED = 20;
  static LOADING_ICON_ROTATION_SPEED = 90;
  _previewWidgetWindow;
  _navigationList;
  _navigationItemTemplate;
  _renderableItems = [];
  _waitingForOffers = false;
  _messageEvents = null;
  _activeNavigationNode = null;
  _rotatingStar;
  _loadingIcon;
  _isReady = false;
  _gridItemTemplate;
  _shopItemGrid;
  _gridItems = [];
  _selectedItem = null;
  _previewer;
  _storeOffers = [];
  _offersByCategory = {};
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    return this._collectiblesController;
  }
  get activeWallet() {
    return this._collectiblesView.activeWallet;
  }
  get navigationItemTemplate() {
    return this._navigationItemTemplate;
  }
  update(deltaTime) {
    if (!this._disposed) {
      if (this._isReady) {
        let rotationDelta = ShopTab.BG_STAR_ROTATE_SPEED * (deltaTime / 1e3);
        if (this._rotatingStar != null) {
          this._rotatingStar.rotation += rotationDelta;
          this._rotatingStar.rotation %= 360;
          this._rotatingStar.invalidate();
        }
      } else if (this._loadingIcon != null) {
        let rotationDelta = ShopTab.LOADING_ICON_ROTATION_SPEED * (deltaTime / 1e3);
        this._loadingIcon.rotation += rotationDelta;
        this._loadingIcon.rotation %= 360;
        this._loadingIcon.invalidate();
      }
    }
  }
  activateCategory(activeNavigationNode) {
    if (this._activeNavigationNode !== activeNavigationNode) {
      this._activeNavigationNode?.deactivate();
      this._activeNavigationNode = activeNavigationNode;
      this._activeNavigationNode.activate();
      this.populateGridItems();
    }
  }
  selectItem(shopCollectibleItemRenderer) {
    this._selectedItem?.deactivate();
    this._selectedItem = shopCollectibleItemRenderer ?? null;
    if (this._selectedItem != null) {
      this._selectedItem.activate();
      this.initItemPreview();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.controller.removeUpdateReceiver(this);
      this._previewer.clearPreviewer();
      this._previewer.dispose();
      this.clearNavigationList();
      this.clearGridItems();
      this.removeMessageEvents();
      this.buyButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClickBuy);
    }
  }
  addMessageEvents() {
    this._messageEvents = [new NftStoreOffersMessageEvent(this.onNftStoreOffers)];
    for (let messageEvent of this._messageEvents) this._collectiblesController.addMessageEvent(messageEvent);
  }
  onNftStoreOffers = __name((event) => {
    if (!this._waitingForOffers || (this._navigationList?.numListItems ?? 0) !== 0) return;
    this._waitingForOffers = false;
    let parser = ClassUtils.getParserAs(event, NftStoreOffersMessageEventParser);
    if (parser != null) {
      this._storeOffers = parser?.nftStoreOffers ?? [];
      this.createNavigationNodes();
      if (this._renderableItems.length > 0) {
        this.activateCategory(this._renderableItems[0]);
      }
      this.setReady(true);
      if (this.collectionContainer != null) {
        this.collectionContainer.visible = this._renderableItems.length > 0;
      }
    }
  }, "onNftStoreOffers");
  createNavigationNodes() {
    this._offersByCategory = {};
    for (let offer of this._storeOffers) {
      let localization = this._collectiblesController.localizationManager.getLocalization(
        this.getNavigationCategory(offer.productInfo.productTypeId),
      );
      if (this._offersByCategory[localization] == null) {
        this._offersByCategory[localization] = [];
        let shopNavigationNodeRenderer = new ShopNavigationNodeRenderer(this, localization);
        if (shopNavigationNodeRenderer.window != null) {
          this._navigationList?.addListItem(shopNavigationNodeRenderer.window);
        }
        this._renderableItems.push(shopNavigationNodeRenderer);
      }
      this._offersByCategory[localization].push(offer);
    }
  }
  getNavigationCategory(productTypeId) {
    switch (productTypeId) {
      case ProductCategoryEnum.FLOOR_ITEM:
      case ProductCategoryEnum.WALL_ITEM:
        return "shop.furni.title";
      case ProductCategoryEnum.CLOTHING:
        return "shop.clothes.title";
      case ProductCategoryEnum.PET:
        return "shop.pets.title";
      default:
        return "product.type.other";
    }
  }
  setReady(isReady) {
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = isReady;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !isReady;
    }
    this._isReady = isReady;
  }
  requestNftStoreOffers() {
    this.clearNavigationList();
    this._waitingForOffers = true;
    this._collectiblesController.send(new GetNftStoreOffersMessageComposer());
  }
  populateGridItems() {
    this.clearGridItems();
    let offers =
      this._activeNavigationNode != null ? (this._offersByCategory[this._activeNavigationNode.category] ?? []) : [];
    if (offers.length !== 0) {
      for (let offer of offers) {
        let gridItem = this._gridItemTemplate?.clone();
        if (gridItem == null) continue;
        let shopCollectibleItemRenderer = new ShopCollectibleItemRenderer(this.controller, offer, gridItem, this);
        this.itemGrid?.addGridItem(gridItem);
        this._gridItems.push(shopCollectibleItemRenderer);
      }
      if (this._gridItems.length > 0) {
        this.selectItem(this._gridItems[0]);
      }
    }
  }
  clearGridItems() {
    this._selectedItem = null;
    for (let itemRenderer of this._gridItems) itemRenderer.dispose();
    this._gridItems = [];
    this.itemGrid?.destroyGridItems();
  }
  initItemPreview() {
    let selectedItem = this._selectedItem;
    if (selectedItem == null) return;
    let offer = selectedItem.offer;
    this._previewer.clearPreviewer();
    this._collectiblesController.previewImage(selectedItem.renderableItem, this._previewer);
    if (this.productNameText != null) {
      this.productNameText.caption = this._collectiblesController.getProductName(selectedItem.renderableItem);
    }
    if (this.emeraldPriceText != null) {
      this.emeraldPriceText.caption = `${offer.emeraldPrice}`;
    }
    let hasMintLimit = offer.mintLimit > 0;
    if (this.mintLimitContainer != null) {
      this.mintLimitContainer.visible = hasMintLimit;
    }
    if (hasMintLimit && this.mintLimitText != null) {
      this.mintLimitText.caption = `${offer.mintedCount}/${offer.mintLimit}`;
    }
    if (offer.mintedCount < offer.mintLimit || offer.mintLimit === -1) {
      this.buyButton?.enable();
    } else {
      this.buyButton?.disable();
    }
  }
  onClickBuy = __name((event) => {
    if (this._selectedItem == null) return;
    let nftStorePurchaseOffer = new NftStorePurchaseOffer(this._selectedItem.offer);
    let catalog = this.controller.catalog;
    if (catalog.getPurse().emeraldBalance < nftStorePurchaseOffer.priceInEmerald) {
      catalog.showNotEnoughActivityPointsAlert(0);
      return;
    }
    catalog.showPurchaseConfirmation(nftStorePurchaseOffer, -1, this.activeWallet ?? "", 1, null);
  }, "onClickBuy");
  clearNavigationList() {
    this._activeNavigationNode = null;
    this._navigationList?.removeListItems();
    for (let renderableItem of this._renderableItems) renderableItem.dispose();
    this._renderableItems = [];
  }
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let messageEvent of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = null;
    }
  }
  get collectionContainer() {
    return this._previewWidgetWindow?.findChildByName("collection_content");
  }
  get loadingContainer() {
    return this._previewWidgetWindow?.findChildByName("loading_contents");
  }
  get loadedContainer() {
    return this._previewWidgetWindow?.findChildByName("loaded_content");
  }
  get itemGrid() {
    return this._shopItemGrid;
  }
  get avatarImageWidget() {
    return this._previewWidgetWindow?.findChildByName("avatar_image_widget");
  }
  get badgeImageWidget() {
    return this._previewWidgetWindow?.findChildByName("badge_image_widget");
  }
  get petImageWidget() {
    return this._previewWidgetWindow?.findChildByName("pet_image_widget");
  }
  get effectImageWidget() {
    return this._previewWidgetWindow?.findChildByName("effect_image_widget");
  }
  get unknownImageWindow() {
    return this._previewWidgetWindow?.findChildByName("unknown_image");
  }
  get placeholderImage() {
    return this._previewWidgetWindow?.findChildByName("placeholder_image");
  }
  get productPreviewBitmap() {
    return this._previewWidgetWindow?.findChildByName("product_preview");
  }
  get productNameText() {
    return this._previewWidgetWindow?.findChildByName("preview_furni_name");
  }
  get buyButton() {
    return this._previewWidgetWindow?.findChildByName("buy_button");
  }
  get emeraldPriceText() {
    return this._previewWidgetWindow?.findChildByName("price_text");
  }
  get mintLimitText() {
    return this._previewWidgetWindow?.findChildByName("mintlimit_text");
  }
  get mintLimitContainer() {
    return this._previewWidgetWindow?.findChildByName("mintlimit_container");
  }
};
