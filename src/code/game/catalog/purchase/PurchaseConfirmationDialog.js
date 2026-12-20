var PurchaseConfirmationDialog = class PurchaseConfirmationDialog {
  constructor(localization, assets) {
    this._localization = localization;
    this._assets = assets;
  }
  static {
    __name(this, "PurchaseConfirmationDialog");
  }
  static MAX_SUGGESTIONS = 10;
  static SUGGESTION_COLOR_EVEN = 4293848814;
  static SUGGESTION_COLOR_ODD = 4294967295;
  static SUGGESTION_COLOR_HIGHLIGHT = 4291613146;
  _catalog = null;
  _roomEngine = null;
  _offerId = -1;
  _productType = "";
  _habbiconId = 0;
  _pageId = -1;
  _extraParameter = "";
  _stuffData = null;
  _friends = null;
  _userName = null;
  _suggestionContainer = null;
  _suggestionTemplate = null;
  _highlightIndex = -1;
  _quantity = 1;
  _nftProductCode = "";
  _receiverName = "";
  _pendingImageId = 0;
  _defaultStuffType = 0;
  _stuffTypes = [];
  _ribbonTypes = [];
  _boxTypes = [];
  _selectedRibbonType = 0;
  _boxIndex = 0;
  _selectedStuffType = 0;
  _raffleDotCount = 0;
  _raffleTimer = null;
  _window = null;
  _disposed = false;
  showOffer(
    catalog,
    roomEngine,
    unknownIHabboCatalog1,
    pageId,
    extraParameter,
    quantity,
    stuffData,
    friends,
    userName,
    bitmapData,
  ) {
    this._catalog = catalog;
    this._roomEngine = roomEngine;
    this._offerId = unknownIHabboCatalog1.offerId;
    this._pageId = pageId;
    this._extraParameter = extraParameter;
    this._stuffData = stuffData;
    this._friends = friends;
    this._userName = userName;
    this._quantity = quantity;
    if (unknownIHabboCatalog1 instanceof Offer && unknownIHabboCatalog1.product != null) {
      this._productType = unknownIHabboCatalog1.product.productType;
      this._habbiconId =
        this._productType === ProductTypeEnum.PRODUCT_TYPE_HABBICON
          ? Number(unknownIHabboCatalog1.product.extraParam) | 0
          : 0;
    } else if (
      unknownIHabboCatalog1 instanceof ClubBuyOfferData ||
      HabboCatalogUtils.buildersClub(unknownIHabboCatalog1.localizationId)
    )
      this._productType = ProductTypeEnum.PRODUCT_TYPE_CLUB;
    else if (unknownIHabboCatalog1 instanceof GameTokensOffer)
      this._productType = ProductTypeEnum.PRODUCT_TYPE_GAME_TOKEN;
    else if (unknownIHabboCatalog1 instanceof MintTokenPurchaseOffer)
      this._productType = ProductTypeEnum.PRODUCT_TYPE_MINT_TOKEN;
    else if (unknownIHabboCatalog1 instanceof NftStorePurchaseOffer) {
      this._productType = ProductTypeEnum.PRODUCT_TYPE_NFT;
      this._nftProductCode = unknownIHabboCatalog1.productCode;
    } else return;
    this.showConfirmationDialog(unknownIHabboCatalog1, bitmapData);
    this._catalog.syncPlacedOfferWithPurchase(unknownIHabboCatalog1);
  }
  dispose() {
    if (!this.disposed) {
      this.hideRaffle();
      this._disposed = true;
      this._catalog = null;
      this._roomEngine = null;
      this._offerId = -1;
      this._habbiconId = 0;
      this._pageId = -1;
      this._extraParameter = "";
      this._friends = null;
      this._window?.dispose();
      this._window = null;
      if (this._raffleTimer != null && this._raffleTimer.running) {
        this._raffleTimer.stop();
      }
      this._raffleTimer = null;
      this._suggestionContainer = null;
      this._suggestionTemplate?.dispose();
      this._suggestionTemplate = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get productType() {
    return this._productType;
  }
  getIconWrapper() {
    return this._window?.findChildByName("product_image") ?? null;
  }
  getNftImage() {
    return this._window?.findChildByName("nft_image")?.widget ?? null;
  }
  isGiftPurchase() {
    return this._receiverName !== "";
  }
  imageReady(imageId, bitmapData) {
    if (imageId === this._pendingImageId) {
      this._pendingImageId = 0;
      this.setImage(bitmapData, true);
    }
  }
  imageFailed(imageId) {}
  getAvatarFaceBitmap(figure) {
    if (this._catalog == null || this._catalog.avatarRenderManager_ == null) return null;
    let faceBitmap = null;
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(figure, AvatarScaleType.LARGE, null, this);
    if (avatarImage != null) {
      faceBitmap = avatarImage.getCroppedImage(AvatarSetType.HEAD);
      avatarImage.dispose();
    }
    return faceBitmap;
  }
  avatarImageReady(figure) {
    if (this._catalog == null || this._window == null || this._window.disposed || this.disposed) return;
    if (figure === this._catalog.sessionDataManager.figure) {
      this.updateGiftDialogAvatarImage();
    }
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(figure, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) return;
    avatarImage.setDirection(AvatarSetType.FULL, 3);
    avatarImage.appendAction(AvatarAction.EXPRESSION_WAVE);
    avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let image = avatarImage.getImage(AvatarSetType.FULL, true);
    avatarImage.dispose();
    this.setImage(image, true);
  }
  ltdRaffleStarted() {
    let raffleContainer = this._window?.findChildByName("raffle_container");
    if (raffleContainer != null) {
      raffleContainer.visible = true;
    }
    this._raffleDotCount = 1;
    this.updateDots();
    this._raffleTimer = new Timer(150);
    this._raffleTimer.addEventListener(TimerEvent.TIMER, this.onRaffleTimerTick);
    this._raffleTimer.start();
  }
  ltdRaffleEnded() {
    if (!this._disposed) {
      let raffleContainer = this._window?.findChildByName("raffle_container");
      if (raffleContainer != null) {
        raffleContainer.visible = false;
      }
      if (this._raffleTimer != null && this._raffleTimer.running) {
        this._raffleTimer.stop();
      }
      this._raffleTimer = null;
    }
  }
  receiverNotFound() {
    if (!this.disposed) {
      this.enableGiftButton(true);
      if (this._catalog != null) {
        this._catalog.windowManager.alert(
          "${catalog.gift_wrapping.receiver_not_found.title}",
          "${catalog.gift_wrapping.receiver_not_found.info}",
          0,
          this.alertHandler,
        );
      }
    }
  }
  notEnoughCredits() {
    if (!(this.disposed || this._window == null)) {
      this.enableGiftButton(true);
      this.safeEnable("header_button_close");
      this._window.findChildByName("use_free_checkbox")?.select();
    }
  }
  turnIntoGifting() {
    let buyButton = this._window?.findChildByName("buy_button");
    if (!(buyButton == null || this._window == null)) {
      buyButton.removeEventListener(WindowMouseEvent.CLICK, this.onBuyButtonClick);
      buyButton.addEventListener(WindowMouseEvent.CLICK, this.onGiftButtonClick);
      buyButton.caption = "${catalog.purchase_confirmation.gift}";
      this._window.caption = "${catalog.purchase_confirmation.gift.title}";
    }
  }
  setImage(bitmapData, disposeSource) {
    if (this._window == null || bitmapData == null || this.disposed) return;
    let iconWrapper = this.getIconWrapper();
    if (iconWrapper == null) return;
    iconWrapper.bitmap?.dispose();
    iconWrapper.bitmap = null;
    iconWrapper.bitmap = new BitmapData(iconWrapper.width, iconWrapper.height, true, 0);
    let offsetX = Math.trunc((iconWrapper.width - bitmapData.width) * 0.5);
    let offsetY = Math.trunc((iconWrapper.height - bitmapData.height) * 0.5);
    iconWrapper.bitmap.draw(bitmapData, new FlashMatrix(1, 0, 0, 1, offsetX, offsetY));
    if (disposeSource) {
      bitmapData.dispose();
    }
  }
  showConfirmationDialog(unknownIHabboCatalog1, bitmapData) {
    if (
      this._catalog == null ||
      (this._window?.dispose(),
      (this._window = this._catalog.utils.createWindow("purchase_confirmation", 2)),
      this._window == null)
    )
      return;
    this._window.color =
      unknownIHabboCatalog1 instanceof MintTokenPurchaseOffer || unknownIHabboCatalog1 instanceof NftStorePurchaseOffer
        ? 2763306
        : 4296112;
    this.updateLocalizations(unknownIHabboCatalog1);
    let purchaseCostBox = this._window.findChildByName("purchase_cost_box");
    if (purchaseCostBox != null) {
      this._catalog.utils.showPriceInContainer(purchaseCostBox, unknownIHabboCatalog1, this._quantity);
    }
    this.addClickListener("buy_button", this.onBuyButtonClick);
    this.addClickListener("cancel_button", this.onClose);
    this.addClickListener("header_button_close", this.onClose);
    this.hideRaffle();
    this._window.center();
    if (this._catalog.getBoolean("disclaimer.credit_spending.enabled")) {
      this._window
        .findChildByName("spending_disclaimer")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onSpendingDisclaimerClicked);
      this._window
        .findChildByName("spending_disclaimer")
        ?.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.onSpendingDisclaimerClicked);
      this.setDisclaimerAccepted(false);
    } else {
      this._window.findChildByName("disclaimer")?.dispose();
      this.setDisclaimerAccepted(true);
    }
    let productName = this._window.findChildByName("product_name");
    if (productName != null) {
      let productData = this._catalog.getProductData(unknownIHabboCatalog1.localizationId);
      productName.text = productData == null ? unknownIHabboCatalog1.localizationId : productData.name;
    }
    let quantity = this._window.findChildByName("quantity");
    if (quantity != null) {
      if (this._catalog.multiplePurchaseEnabled && this._quantity > 1) {
        quantity.text = `X ${this._quantity}`;
      } else {
        this._window.findChildByName("properties_itemlist")?.removeListItem(quantity);
      }
    }
    let freeQuantityWindow = this._window.findChildByName("freeQuantity");
    if (freeQuantityWindow != null && ((freeQuantityWindow.visible = false), this._catalog.bundleDiscountEnabled)) {
      let discountItemsCount = this._catalog.utils.getDiscountItemsCount(this._quantity);
      freeQuantityWindow.visible = discountItemsCount > 0;
      this._catalog.localization?.registerParameter("shop.bonus.items.count", "amount", discountItemsCount.toString());
    }
    let nftImage = this._window.findChildByName("nft_image");
    let widget = nftImage?.widget;
    if (unknownIHabboCatalog1 instanceof NftStorePurchaseOffer) {
      widget.productInfo = new RenderableShopNftItem(unknownIHabboCatalog1.productInfo);
      return;
    } else {
      if (nftImage != null) {
        nftImage.visible = false;
      }
      widget?.clearPreviewer();
    }
    if (this.getIconWrapper() == null) return;
    let imageSet = false;
    if (ProductImageConfiguration.hasProductImage(unknownIHabboCatalog1.localizationId)) {
      let imageName = ProductImageConfiguration.PRODUCT_IMAGES[unknownIHabboCatalog1.localizationId];
      let assetByName = this._assets.getAssetByName(imageName);
      if (assetByName != null) {
        this.setImage(assetByName.content, false);
        imageSet = true;
      }
    }
    if (
      !imageSet &&
      (unknownIHabboCatalog1.product != null || unknownIHabboCatalog1 instanceof MintTokenPurchaseOffer)
    ) {
      let furnitureImage = null;
      let previewBitmap = null;
      let productClassId = 0;
      let extraParam = "";
      if (unknownIHabboCatalog1 instanceof Offer && unknownIHabboCatalog1.product != null) {
        productClassId = unknownIHabboCatalog1.product.productClassId;
        extraParam = unknownIHabboCatalog1.product.extraParam;
      }
      if (bitmapData == null) {
        switch (this.productType) {
          case ProductTypeEnum.PRODUCT_TYPE_STUFF:
            furnitureImage =
              this._roomEngine?.getFurnitureImage(
                productClassId,
                new Vector3d(90, 0, 0),
                64,
                this,
                0,
                extraParam,
                -1,
                -1,
                this._stuffData,
              ) ?? null;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_ITEM:
            furnitureImage =
              this._roomEngine?.getWallItemImage(productClassId, new Vector3d(90, 0, 0), 64, this, 0, extraParam) ??
              null;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
            previewBitmap = this._catalog.getPixelEffectIcon(productClassId);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_CLUB:
            previewBitmap = this._catalog.getSubscriptionProductIcon(productClassId);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_MINT_TOKEN:
            previewBitmap =
              this._catalog.getMintTokenProductIcon() ?? this._assets.getAssetByName("minting_token_large")?.content;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
            previewBitmap = this._catalog.freeFlowChat.chatStyleLibrary
              .getStyle(Number.parseInt(extraParam, 10))
              .selectorPreview.clone();
            break;
          case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
            previewBitmap = this.getFigureImage(extraParam);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_HABBICON:
            previewBitmap = this.getHabbiconPreviewBitmap(extraParam);
            if (previewBitmap == null) {
              previewBitmap = new BitmapData(40, 40, false, 9408399);
            }
            break;
        }
        if (furnitureImage != null) {
          previewBitmap = furnitureImage.data;
          this._pendingImageId = furnitureImage.id;
        }
      } else previewBitmap = bitmapData;
      this.setImage(previewBitmap, true);
      RentUtils.updateBuyCaption(unknownIHabboCatalog1, this._window.findChildByName("buy_button"));
    }
  }
  getFigureImage(figure) {
    if (this._catalog == null) return null;
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(figure, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) return null;
    avatarImage.setDirection(AvatarSetType.FULL, 3);
    avatarImage.appendAction(AvatarAction.EXPRESSION_WAVE);
    avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let image = avatarImage.getImage(AvatarSetType.FULL, true);
    avatarImage.dispose();
    return image;
  }
  enableGiftDialogAvatarImage(visible) {
    if (this._window?.findChildByName("avatar_image") != null) {
      if (visible) {
        this.updateGiftDialogAvatarImage();
      } else {
        this.updateUnknownSenderAvatarImage();
      }
    }
    let messageFrom = this._window?.findChildByName("message_from");
    if (messageFrom != null) {
      messageFrom.visible = visible;
    }
  }
  updateGiftDialogAvatarImage() {
    if (this._catalog == null) return;
    let avatarFaceBitmap = this.getAvatarFaceBitmap(this._catalog.sessionDataManager.figure);
    if (avatarFaceBitmap != null) {
      this.updateAvatarImage(avatarFaceBitmap);
    }
  }
  updateUnknownSenderAvatarImage() {
    let content = this._assets.getAssetByName("gift_incognito")?.content;
    if (content != null) {
      this.updateAvatarImage(content.clone());
    }
  }
  updateAvatarImage(bitmapData) {
    let avatarImage = this._window?.findChildByName("avatar_image");
    if (avatarImage != null) {
      avatarImage.bitmap = bitmapData;
      avatarImage.width = bitmapData.width;
      avatarImage.height = bitmapData.height;
    }
  }
  showGiftDialog() {
    this._window?.dispose();
    let giftWrappingConfiguration = this._catalog?.giftWrappingConfiguration ?? null;
    if (
      this._catalog == null ||
      giftWrappingConfiguration == null ||
      ((this._window = this._catalog.utils.createWindow("gift_wrapping")), this._window == null)
    )
      return;
    this._window.center();
    this.addClickListener("give_gift_button", this.onGiveGiftButtonClick);
    this.addClickListener("cancel_link_region", this.onCancelGift);
    this.addClickListener("header_button_close", this.onCancelGift);
    let nameInput = this._window.findChildByName("name_input");
    if (nameInput != null) {
      if (this._userName != null) {
        this.setReceiverName(this._userName);
      } else {
        this.focusNameField();
      }
      this.updateNameHint();
      nameInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onNameInputChange);
      nameInput.addEventListener(WindowMouseEvent.DOWN, this.onNameInputMouseDown);
      nameInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onNameInputKeyUp);
      nameInput.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onNameInputFocus);
      nameInput.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onNameInputUnfocus);
    }
    let giftCard = this._window.findChildByName("gift_card");
    if (giftCard != null) {
      let property = this._catalog.getProperty("catalog.gift_wrapping_new.gift_card");
      if (property !== "") {
        giftCard.assetUri = `${this._catalog.getProperty("image.library.url")}Giftcards/${property}.png`;
      }
    }
    let showFaceCheckbox = this._window.findChildByName("show_face_checkbox");
    if (showFaceCheckbox != null) {
      if (this.isModerator()) {
        showFaceCheckbox.visible = true;
        showFaceCheckbox.select();
        showFaceCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onShowFaceSelected);
        showFaceCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onShowFaceUnselected);
      } else {
        showFaceCheckbox.visible = false;
      }
    }
    let faceCheckboxTitle = this._window.findChildByName("show_face_checkbox_title");
    if (faceCheckboxTitle != null && !this.isModerator()) {
      faceCheckboxTitle.visible = false;
    }
    this.updateGiftDialogAvatarImage();
    let messageInput = this._window.findChildByName("message_input");
    if (messageInput != null) {
      this.updateMessageHint();
      messageInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onMessageInputChange);
      messageInput.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onMessageInputFocus);
      messageInput.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onMessageInputUnfocus);
    }
    let messageFrom = this._window.findChildByName("message_from");
    if (messageFrom != null) {
      let userName = this._catalog.sessionDataManager?.userName ?? "";
      let localizationKey = "catalog.gift_wrapping_new.message_from";
      this._localization.registerParameter(localizationKey, "name", userName);
      messageFrom.caption = this._localization.getLocalization(localizationKey, userName);
    }
    this.addClickListener("ribbon_prev", this.onPreviousGiftWrap);
    this.addClickListener("ribbon_next", this.onNextGiftWrap);
    this.addClickListener("box_prev", this.onPreviousGiftBox);
    this.addClickListener("box_next", this.onNextGiftBox);
    this._localization.registerParameter(
      "catalog.gift_wrapping_new.price",
      "price",
      giftWrappingConfiguration.price.toString(),
    );
    this._defaultStuffType = 0;
    this._stuffTypes = giftWrappingConfiguration.stuffTypes.slice();
    this._boxTypes = giftWrappingConfiguration.boxTypes.slice();
    this._ribbonTypes = giftWrappingConfiguration.ribbonTypes.slice();
    if (giftWrappingConfiguration.defaultStuffTypes.length > 0) {
      let randomIndex = Math.floor(Math.random() * giftWrappingConfiguration.defaultStuffTypes.length);
      this._defaultStuffType = giftWrappingConfiguration.defaultStuffTypes[randomIndex];
    }
    this._boxTypes.push(this._defaultStuffType);
    this._selectedStuffType = this._stuffTypes[0] ?? 0;
    this._selectedRibbonType = this._ribbonTypes[0] ?? 0;
    this._boxIndex = this._catalog.getInteger("catalog.purchase.gift_wrapping.default_box_index", 0);
    if (this._boxIndex < 0 || this._boxIndex > this._boxTypes.length - 1) {
      this._boxIndex = 0;
    }
    this.initColorGrid();
    this.updateColorGrid();
    this.updatePreview();
  }
  isModerator() {
    return this._catalog?.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false;
  }
  isShowPurchaserName() {
    return this.isModerator() ? (this._window?.findChildByName("show_face_checkbox")?.isSelected ?? false) : true;
  }
  isDefaultBoxSelected() {
    return this._boxTypes[this._boxIndex] === this._defaultStuffType;
  }
  static isValentinesBox(boxType) {
    return boxType === 8;
  }
  updateGiftDialogLabels() {
    if (this._window == null || this._window.disposed) return;
    let defaultBoxSelected = this.isDefaultBoxSelected();
    let pickBoxTitle = this._window.findChildByName("pick_box_title");
    if (pickBoxTitle != null) {
      let localizationKey = defaultBoxSelected
        ? "catalog.gift_wrapping_new.box.default"
        : `catalog.gift_wrapping_new.box.${this._boxTypes[this._boxIndex]}`;
      pickBoxTitle.text = this._localization.getLocalizationRaw(localizationKey)?.value ?? localizationKey;
    }
    let pickBoxPriceTitle = this._window.findChildByName("pick_box_price_title");
    if (pickBoxPriceTitle != null) {
      let localizationKey = defaultBoxSelected
        ? "catalog.gift_wrapping_new.freeprice"
        : "catalog.gift_wrapping_new.price";
      pickBoxPriceTitle.text = this._localization.getLocalizationRaw(localizationKey)?.value ?? localizationKey;
    }
    let priceBoxContainer = this._window.findChildByName("price_box_container");
    let smallCoin = priceBoxContainer?.getListItemByName("small_coin") ?? null;
    if (smallCoin != null && priceBoxContainer != null) {
      smallCoin.visible = !defaultBoxSelected;
      priceBoxContainer.arrangeListItems();
    }
    let ribbonTitle = this._window.findChildByName("pick_ribbon_title");
    if (ribbonTitle != null) {
      let localizationKey = `catalog.gift_wrapping_new.ribbon.${this._selectedRibbonType}`;
      ribbonTitle.text = this._localization.getLocalizationRaw(localizationKey)?.value ?? localizationKey;
    }
  }
  updatePreview() {
    if (
      this._ribbonTypes.length === 0 ||
      this._boxTypes.length === 0 ||
      this._window == null ||
      this._roomEngine == null
    )
      return;
    if (this._selectedRibbonType < 0) {
      this._selectedRibbonType = this._ribbonTypes.length - 1;
    }
    if (this._selectedRibbonType > this._ribbonTypes.length - 1) {
      this._selectedRibbonType = 0;
    }
    if (this._boxIndex < 0) {
      this._boxIndex = this._boxTypes.length - 1;
    }
    if (this._boxIndex > this._boxTypes.length - 1) {
      this._boxIndex = 0;
    }
    let boxType = this._boxTypes[this._boxIndex];
    if (PurchaseConfirmationDialog.isValentinesBox(boxType)) {
      this._selectedRibbonType = 10;
      if (this._selectedRibbonType > this._ribbonTypes.length - 1) {
        this._selectedRibbonType = 0;
      }
    }
    let extraParam = (boxType * 1e3 + this._ribbonTypes[this._selectedRibbonType]).toString();
    let stuffType = this._selectedStuffType;
    if (this.isDefaultBoxSelected()) {
      this.enableBoxColorAndRibbonSelectors(false);
      stuffType = this._defaultStuffType;
      extraParam = "";
    } else {
      if (PurchaseConfirmationDialog.isValentinesBox(boxType)) {
        this.enableBoxColorAndRibbonSelectors(false);
      } else {
        this.enableBoxColorAndRibbonSelectors(true);
        if (boxType >= 3 && boxType <= 6) {
          this.enableBoxColorSelectors(false);
        }
      }
    }
    let furnitureImage = this._roomEngine.getFurnitureImage(stuffType, new Vector3d(180), 64, this, 0, extraParam);
    if (furnitureImage != null) {
      this._pendingImageId = furnitureImage.id;
      this.setImage(furnitureImage.data, true);
      this.showSuggestions(false);
      this.updateGiftDialogLabels();
    }
  }
  initColorGrid() {
    if (this._window == null || this._catalog == null) return;
    let colorGrid = this._window.findChildByName("color_grid");
    if (colorGrid == null) return;
    colorGrid.destroyGridItems();
    let window = this._catalog.utils.createWindow("gift_palette_item");
    if (window != null)
      for (let stuffType of this._stuffTypes) {
        let furnitureData = this._catalog.getFurnitureData(stuffType, ProductTypeEnum.PRODUCT_TYPE_STUFF);
        let paletteItem = window.clone();
        if (furnitureData == null || paletteItem == null) continue;
        paletteItem.addEventListener(WindowMouseEvent.CLICK, this.onColorItemClick);
        let color = paletteItem.findChildByName("color");
        if (color != null) {
          color.color = furnitureData.colours[0];
          paletteItem.id = stuffType;
          colorGrid.addGridItem(paletteItem);
        }
      }
  }
  giveGift() {
    if (this._window == null) return;
    let nameInput = this._window.findChildByName("name_input");
    if (nameInput == null) return;
    let messageInput = this._window.findChildByName("message_input");
    let defaultBoxSelected = this.isDefaultBoxSelected();
    this._catalog.purchaseProductAsGift(
      this._pageId,
      this._offerId,
      this._extraParameter,
      nameInput.caption,
      messageInput?.caption ?? "",
      defaultBoxSelected ? this._defaultStuffType : this._selectedStuffType,
      defaultBoxSelected ? 0 : this._boxTypes[this._boxIndex],
      defaultBoxSelected ? 0 : this._ribbonTypes[this._selectedRibbonType],
      this.isShowPurchaserName(),
    );
  }
  onSpendingDisclaimerClicked = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.setDisclaimerAccepted(target.isSelected);
    }
  }, "onSpendingDisclaimerClicked");
  setDisclaimerAccepted(accepted) {
    let buyButton = this._window?.findChildByName("buy_button");
    if (buyButton != null) {
      if (accepted) {
        buyButton.enable();
      } else {
        buyButton.disable();
      }
    }
  }
  updateLocalizations(unknownIHabboCatalog1) {
    if (this._catalog == null) return;
    let productData = this._catalog.getProductData(unknownIHabboCatalog1.localizationId);
    let offerName = productData == null ? "" : productData.name;
    this._catalog.windowManager.registerLocalizationParameter(
      "catalog.purchase.confirmation.dialog.costs",
      "offer_name",
      offerName,
    );
  }
  addClickListener(windowName, callback) {
    this._window?.findChildByName(windowName)?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  safeDisable(windowName) {
    this._window?.findChildByName(windowName)?.disable();
  }
  safeEnable(windowName) {
    this._window?.findChildByName(windowName)?.enable();
  }
  onBuyButtonClick = __name((event) => {
    if (
      this._catalog != null &&
      !(this._productType === ProductTypeEnum.PRODUCT_TYPE_HABBICON && !this._catalog.getBoolean("habbicons.enabled"))
    ) {
      if (
        this._productType === ProductTypeEnum.PRODUCT_TYPE_HABBICON &&
        this._catalog.isHabbiconOwned(this._habbiconId)
      ) {
        this._catalog.showHabbiconAlreadyOwnedAlert();
        return;
      }
      this.safeDisable("buy_button");
      this.safeDisable("cancel_button");
      this.safeDisable("publish_check");
      if (this._productType === ProductTypeEnum.PRODUCT_TYPE_GAME_TOKEN) {
        this._catalog.purchaseGameTokensOffer(this._extraParameter);
      } else {
        if (this._productType === ProductTypeEnum.PRODUCT_TYPE_MINT_TOKEN) {
          this._catalog.purchaseMintTokens(this._offerId, this._extraParameter);
        } else {
          if (this._productType === ProductTypeEnum.PRODUCT_TYPE_NFT) {
            this._catalog.purchaseNftOffer(this._nftProductCode, this._extraParameter);
          } else {
            this._catalog.purchaseProduct(this._pageId, this._offerId, this._extraParameter, this._quantity);
            this._catalog.currentPage?.dispatchWidgetEvent(new CatalogWidgetEvent(CatalogWidgetEventEnum.PURCHASE));
          }
        }
      }
    }
  }, "onBuyButtonClick");
  onGiftButtonClick = __name((event) => {
    this.showGiftDialog();
    HabboTracking.getInstance().trackEventLog("Catalog", "clickConfirm", "client.buy_as_gift.clicked");
  }, "onGiftButtonClick");
  onClose = __name((event) => {
    this._catalog.resetPlacedOfferData();
    this.dispose();
  }, "onClose");
  onGiveGiftButtonClick = __name((event) => {
    this.giveGift();
    this.enableGiftButton(false);
    if (this._catalog != null) {
      this._catalog.giftReceiver = null;
      this._catalog.resetPlacedOfferData();
    }
  }, "onGiveGiftButtonClick");
  onCancelGift = __name((event) => {
    this._catalog.resetPlacedOfferData();
    this.dispose();
  }, "onCancelGift");
  onPreviousGiftWrap = __name((event) => {
    this._selectedRibbonType--;
    this.updatePreview();
  }, "onPreviousGiftWrap");
  onNextGiftWrap = __name((event) => {
    this._selectedRibbonType++;
    this.updatePreview();
  }, "onNextGiftWrap");
  onPreviousGiftBox = __name((event) => {
    this._boxIndex--;
    this.updatePreview();
  }, "onPreviousGiftBox");
  onNextGiftBox = __name((event) => {
    this._boxIndex++;
    this.updatePreview();
  }, "onNextGiftBox");
  onNameInputChange = __name((event) => {
    let target = event.target;
    if (target == null || (this.updateNameHint(), this._receiverName === target.caption)) return;
    let query = target.caption.toLowerCase();
    let suggestions = [];
    for (let friendName of this._friends ?? [])
      if (
        (friendName.toLowerCase().search(query) !== -1 && suggestions.push(friendName),
        suggestions.length >= PurchaseConfirmationDialog.MAX_SUGGESTIONS)
      )
        break;
    this._receiverName = target.caption;
    this.updateSuggestions(suggestions);
  }, "onNameInputChange");
  onNameInputMouseDown = __name((event) => {
    this.showSuggestions(false);
  }, "onNameInputMouseDown");
  onNameInputKeyUp = __name((event) => {
    let keyboardEvent = event;
    let target = event.target;
    switch (keyboardEvent.keyCode) {
      case 38:
        this.highlightSuggestion(this._highlightIndex - 1);
        break;
      case 40:
        this.highlightSuggestion(this._highlightIndex + 1);
        if (
          target != null &&
          target.caption.length === 0 &&
          (this._suggestionContainer == null || !this._suggestionContainer.visible) &&
          this.showAllFriendSuggestions()
        ) {
          this.highlightSuggestion(0);
        }
        break;
      case Keyboard.ENTER:
        this.selectHighlighted();
        break;
      case Keyboard.TAB:
        this.focusMessageField();
        break;
    }
  }, "onNameInputKeyUp");
  showAllFriendSuggestions() {
    if ((this._friends?.length ?? 0) === 0) return false;
    let suggestions = [];
    for (let friendName of this._friends ?? [])
      if ((suggestions.push(friendName), suggestions.length >= PurchaseConfirmationDialog.MAX_SUGGESTIONS)) break;
    this.updateSuggestions(suggestions);
    this.showSuggestions(true);
    return true;
  }
  focusNameField() {
    let nameInput = this._window?.findChildByName("name_input");
    if (nameInput != null) {
      nameInput.visible = true;
      nameInput.focus();
    }
  }
  focusMessageField() {
    let messageInput = this._window?.findChildByName("message_input");
    if (messageInput != null) {
      messageInput.visible = true;
      messageInput.focus();
    }
  }
  selectHighlighted() {
    if (this._suggestionContainer == null || !this._suggestionContainer.visible) return;
    let nameText = this._suggestionContainer
      .findChildByName("suggestion_list")
      ?.getListItemAt(this._highlightIndex)
      ?.findChildByName("name_text");
    if (nameText != null) {
      this.setReceiverName(nameText.caption);
      this.showSuggestions(false);
    }
  }
  showSuggestions(visible) {
    if (this._suggestionContainer != null) {
      this._suggestionContainer.visible = visible;
      if (!visible) {
        this.showMessageInput(true);
      }
    }
  }
  showMessageInput(visible) {
    let messageInput = this._window?.findChildByName("message_input");
    if (messageInput != null) {
      messageInput.visible = visible;
    }
  }
  onMessageInputChange = __name((event) => {
    this.updateMessageHint();
  }, "onMessageInputChange");
  onNameInputFocus = __name((event) => {
    this.updateNameHint();
  }, "onNameInputFocus");
  onNameInputUnfocus = __name((event) => {
    this.updateNameHint();
  }, "onNameInputUnfocus");
  onMessageInputFocus = __name((event) => {
    this.updateMessageHint();
    this.showSuggestions(false);
  }, "onMessageInputFocus");
  onMessageInputUnfocus = __name((event) => {
    this.updateMessageHint();
  }, "onMessageInputUnfocus");
  updateNameHint() {
    let nameInput = this._window?.findChildByName("name_input");
    if (nameInput != null) {
      this.enableHint(
        nameInput.caption == null || nameInput.caption.length === 0,
        "name_input_hint",
        "catalog.gift_wrapping_new.name_hint",
      );
    }
  }
  updateMessageHint() {
    let messageInput = this._window?.findChildByName("message_input");
    if (messageInput != null) {
      this.enableHint(
        messageInput.caption == null || messageInput.caption.length === 0,
        "message_input_hint",
        "catalog.gift_wrapping_new.message_hint",
      );
    }
  }
  enableHint(visible, windowName, localizationKey) {
    let hintWindow = this._window?.findChildByName(windowName);
    if (hintWindow != null) {
      hintWindow.text = this._localization.getLocalization(localizationKey);
      hintWindow.visible = visible;
    }
  }
  enableRibbonSelectors(enabled) {
    if (this._window != null) {
      this.enableWindow(this._window.findChildByName("ribbon_prev"), enabled);
      this.enableWindow(this._window.findChildByName("ribbon_next"), enabled);
      this.enableWindow(this._window.findChildByName("pick_ribbon_title"), enabled);
    }
  }
  enableBoxColorAndRibbonSelectors(enabled) {
    this.enableBoxColorSelectors(enabled);
    this.enableRibbonSelectors(enabled);
  }
  enableBoxColorSelectors(enabled) {
    if (this._window != null) {
      this.enableWindow(this._window.findChildByName("box_color_title"), enabled);
      this.enableWindow(this._window.findChildByName("color_picker_container"), enabled);
    }
  }
  enableWindow(windowModel, enabled) {
    if (windowModel != null && (this.enableElement(windowModel, enabled), !!this.isWindowContainer(windowModel)))
      for (let i = 0; i < windowModel.numChildren; i++) {
        let childWindow = windowModel.getChildAt(i);
        if (childWindow != null) {
          this.enableElement(childWindow, enabled);
          if (this.isWindowContainer(childWindow)) {
            this.enableWindow(childWindow, enabled);
          }
        }
      }
  }
  enableElement(windowModel, enabled) {
    if (enabled) {
      windowModel.blend = 1;
      windowModel.enable();
    } else {
      windowModel.blend = 0.5;
      windowModel.disable();
    }
  }
  updateSuggestions(names) {
    if (
      this._window == null ||
      this._catalog == null ||
      (this._suggestionContainer == null &&
        (this._suggestionContainer = this._window.findChildByName("suggestion_container")),
      this._suggestionTemplate == null &&
        (this._suggestionTemplate = this._catalog.utils.createWindow("suggestion_list_item_new")),
      this._suggestionContainer == null || this._suggestionTemplate == null)
    )
      return;
    let suggestionList = this._suggestionContainer.findChildByName("suggestion_list");
    if (suggestionList == null) return;
    suggestionList.removeListItems();
    if (names.length === 0) {
      this.showSuggestions(false);
      return;
    }
    this.showSuggestions(true);
    let suggestionIndex = 0;
    for (let name of names) {
      let suggestionItem = this._suggestionTemplate.clone();
      if (suggestionItem == null) continue;
      suggestionItem.addEventListener(WindowMouseEvent.CLICK, this.onSuggestionsClick);
      suggestionItem.addEventListener(WindowMouseEvent.OVER, this.onSuggestionsMouseOver);
      let nameText = suggestionItem.findChildByName("name_text");
      if (nameText != null) {
        nameText.text = name;
        if (this._receiverName.length > 0) {
          let matchIndex = name.toLowerCase().search(this._receiverName.toLowerCase());
          if (matchIndex !== -1) {
            let textFormat = nameText.getTextFormat();
            textFormat.bold = true;
            nameText.setTextFormat(
              textFormat,
              matchIndex,
              Math.min(matchIndex + this._receiverName.length, name.length),
            );
          }
        }
        suggestionList.addListItem(suggestionItem);
      }
      suggestionItem.color = this.getColor(suggestionIndex);
      suggestionIndex++;
    }
    this.showMessageInput(names.length < 2);
    this.highlightSuggestion(0);
  }
  onSuggestionsClick = __name((event) => {
    let nameText = event.target?.findChildByName("name_text");
    if (nameText != null) {
      this.setReceiverName(nameText.text);
      this.showSuggestions(false);
    }
  }, "onSuggestionsClick");
  onSuggestionsMouseOver = __name((event) => {
    let target = event.target;
    let suggestionList = this._suggestionContainer?.findChildByName("suggestion_list");
    if (!(target == null || suggestionList == null)) {
      this.highlightSuggestion(suggestionList.getListItemIndex(target));
    }
  }, "onSuggestionsMouseOver");
  highlightSuggestion(highlightIndex) {
    if (this._suggestionContainer == null) return;
    let suggestionList = this._suggestionContainer.findChildByName("suggestion_list");
    if (suggestionList == null) return;
    let previousItem = suggestionList.getListItemAt(this._highlightIndex);
    if (previousItem != null) {
      previousItem.color = this.getColor(this._highlightIndex);
    }
    this._highlightIndex = highlightIndex;
    if (this._highlightIndex < 0) {
      this._highlightIndex = suggestionList.numListItems - 1;
    }
    if (this._highlightIndex >= suggestionList.numListItems) {
      this._highlightIndex = 0;
    }
    let highlightedItem = suggestionList.getListItemAt(this._highlightIndex);
    if (highlightedItem != null) {
      highlightedItem.color = PurchaseConfirmationDialog.SUGGESTION_COLOR_HIGHLIGHT;
    }
  }
  getColor(index) {
    return index % 2 === 0
      ? PurchaseConfirmationDialog.SUGGESTION_COLOR_EVEN
      : PurchaseConfirmationDialog.SUGGESTION_COLOR_ODD;
  }
  setReceiverName(receiverName) {
    let nameInput = this._window?.findChildByName("name_input");
    if (nameInput != null) {
      nameInput.caption = receiverName;
      this.updateNameHint();
      this.focusMessageField();
    }
  }
  onColorItemClick = __name((event) => {
    let target = event.target;
    if (target != null) {
      this._selectedStuffType = target.id;
      this.updateColorGrid();
      this.updatePreview();
    }
  }, "onColorItemClick");
  updateColorGrid() {
    let colorGrid = this._window?.findChildByName("color_grid");
    if (colorGrid != null)
      for (let i = 0; i < colorGrid.numGridItems; i++) {
        let gridItem = colorGrid.getGridItemAt(i);
        let selection = gridItem?.findChildByName("selection");
        if (selection != null && gridItem != null) {
          selection.visible = gridItem.id === this._selectedStuffType;
        }
      }
  }
  onShowFaceSelected = __name((event) => {
    this.enableGiftDialogAvatarImage(true);
    this.updateGiftDialogAvatarImage();
  }, "onShowFaceSelected");
  onShowFaceUnselected = __name((event) => {
    this.enableGiftDialogAvatarImage(false);
  }, "onShowFaceUnselected");
  alertHandler = __name((alert) => {
    alert.dispose();
    this.enableGiftButton(true);
  }, "alertHandler");
  enableGiftButton(enabled) {
    let giveGiftButton = this._window?.findChildByName("give_gift_button");
    if (giveGiftButton != null) {
      if (enabled) {
        giveGiftButton.enable();
      } else {
        giveGiftButton.disable();
      }
    }
  }
  isWindowContainer(element) {
    return typeof element.numChildren == "number";
  }
  hideRaffle() {
    let raffleContainer = this._window?.findChildByName("raffle_container");
    if (raffleContainer != null && raffleContainer.visible) {
      raffleContainer.visible = false;
      if (this._raffleTimer != null) {
        this._catalog?.notifications?.addItem("${notification.raffle.ongoing}", NotificationType.LTD);
      }
    }
  }
  onRaffleTimerTick = __name(() => {
    this._raffleDotCount += 1;
    if (this._raffleDotCount > 14) {
      this._raffleDotCount = 1;
    }
    this.updateDots();
  }, "onRaffleTimerTick");
  updateDots() {
    let raffleText = this._window?.findChildByName("raffle_text");
    if (raffleText == null) return;
    let text = this._localization.getLocalization("catalog.purchase.confirmation.dialog.raffling");
    for (let i = 0; i < this._raffleDotCount; i++) text += ".";
    raffleText.text = text;
  }
  getHabbiconPreviewBitmap(habbiconId) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(Number(habbiconId) | 0, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
};
