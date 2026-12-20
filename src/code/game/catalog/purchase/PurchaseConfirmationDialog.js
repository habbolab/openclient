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
  imageReady(e, bitmapData) {
    if (e === this._pendingImageId) {
      this._pendingImageId = 0;
      this.setImage(bitmapData, true);
    }
  }
  imageFailed(e) {}
  getAvatarFaceBitmap(e) {
    if (this._catalog == null || this._catalog.avatarRenderManager_ == null) return null;
    let t = null;
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (avatarImage != null) {
      t = avatarImage.getCroppedImage(AvatarSetType.HEAD);
      avatarImage.dispose();
    }
    return t;
  }
  avatarImageReady(e) {
    if (this._catalog == null || this._window == null || this._window.disposed || this.disposed) return;
    if (e === this._catalog.sessionDataManager.figure) {
      this.updateGiftDialogAvatarImage();
    }
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) return;
    avatarImage.setDirection(AvatarSetType.FULL, 3);
    avatarImage.appendAction(AvatarAction.EXPRESSION_WAVE);
    avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let image = avatarImage.getImage(AvatarSetType.FULL, true);
    avatarImage.dispose();
    this.setImage(image, true);
  }
  ltdRaffleStarted() {
    let childByName = this._window?.findChildByName("raffle_container");
    if (childByName != null) {
      childByName.visible = true;
    }
    this._raffleDotCount = 1;
    this.updateDots();
    this._raffleTimer = new Timer(150);
    this._raffleTimer.addEventListener(TimerEvent.TIMER, this.onRaffleTimerTick);
    this._raffleTimer.start();
  }
  ltdRaffleEnded() {
    if (!this._disposed) {
      let childByName = this._window?.findChildByName("raffle_container");
      if (childByName != null) {
        childByName.visible = false;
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
    let childByName = this._window?.findChildByName("buy_button");
    if (!(childByName == null || this._window == null)) {
      childByName.removeEventListener(WindowMouseEvent.CLICK, this.onBuyButtonClick);
      childByName.addEventListener(WindowMouseEvent.CLICK, this.onGiftButtonClick);
      childByName.caption = "${catalog.purchase_confirmation.gift}";
      this._window.caption = "${catalog.purchase_confirmation.gift.title}";
    }
  }
  setImage(bitmapData, t) {
    if (this._window == null || bitmapData == null || this.disposed) return;
    let iconWrapper = this.getIconWrapper();
    if (iconWrapper == null) return;
    iconWrapper.bitmap?.dispose();
    iconWrapper.bitmap = null;
    iconWrapper.bitmap = new BitmapData(iconWrapper.width, iconWrapper.height, true, 0);
    let a = Math.trunc((iconWrapper.width - bitmapData.width) * 0.5);
    let s = Math.trunc((iconWrapper.height - bitmapData.height) * 0.5);
    iconWrapper.bitmap.draw(bitmapData, new FlashMatrix(1, 0, 0, 1, a, s));
    if (t) {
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
    let childByName = this._window.findChildByName("purchase_cost_box");
    if (childByName != null) {
      this._catalog.utils.showPriceInContainer(childByName, unknownIHabboCatalog1, this._quantity);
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
    let childByName2 = this._window.findChildByName("product_name");
    if (childByName2 != null) {
      let productData = this._catalog.getProductData(unknownIHabboCatalog1.localizationId);
      childByName2.text = productData == null ? unknownIHabboCatalog1.localizationId : productData.name;
    }
    let childByName3 = this._window.findChildByName("quantity");
    if (childByName3 != null) {
      if (this._catalog.multiplePurchaseEnabled && this._quantity > 1) {
        childByName3.text = `X ${this._quantity}`;
      } else {
        this._window.findChildByName("properties_itemlist")?.removeListItem(childByName3);
      }
    }
    let o = this._window.findChildByName("freeQuantity");
    if (o != null && ((o.visible = false), this._catalog.bundleDiscountEnabled)) {
      let discountItemsCount = this._catalog.utils.getDiscountItemsCount(this._quantity);
      o.visible = discountItemsCount > 0;
      this._catalog.localization?.registerParameter("shop.bonus.items.count", "amount", discountItemsCount.toString());
    }
    let d = this._window.findChildByName("nft_image");
    let widget = d?.widget;
    if (unknownIHabboCatalog1 instanceof NftStorePurchaseOffer) {
      widget.productInfo = new RenderableShopNftItem(unknownIHabboCatalog1.productInfo);
      return;
    } else {
      if (d != null) {
        d.visible = false;
      }
      widget?.clearPreviewer();
    }
    if (this.getIconWrapper() == null) return;
    let l = false;
    if (ProductImageConfiguration.hasProductImage(unknownIHabboCatalog1.localizationId)) {
      let b = ProductImageConfiguration.PRODUCT_IMAGES[unknownIHabboCatalog1.localizationId];
      let assetByName = this._assets.getAssetByName(b);
      if (assetByName != null) {
        this.setImage(assetByName.content, false);
        l = true;
      }
    }
    if (!l && (unknownIHabboCatalog1.product != null || unknownIHabboCatalog1 instanceof MintTokenPurchaseOffer)) {
      let b = null;
      let _ = null;
      let u = 0;
      let p = "";
      if (unknownIHabboCatalog1 instanceof Offer && unknownIHabboCatalog1.product != null) {
        u = unknownIHabboCatalog1.product.productClassId;
        p = unknownIHabboCatalog1.product.extraParam;
      }
      if (bitmapData == null) {
        switch (this.productType) {
          case ProductTypeEnum.PRODUCT_TYPE_STUFF:
            b =
              this._roomEngine?.getFurnitureImage(u, new Vector3d(90, 0, 0), 64, this, 0, p, -1, -1, this._stuffData) ??
              null;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_ITEM:
            b = this._roomEngine?.getWallItemImage(u, new Vector3d(90, 0, 0), 64, this, 0, p) ?? null;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
            _ = this._catalog.getPixelEffectIcon(u);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_CLUB:
            _ = this._catalog.getSubscriptionProductIcon(u);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_MINT_TOKEN:
            _ = this._catalog.getMintTokenProductIcon() ?? this._assets.getAssetByName("minting_token_large")?.content;
            break;
          case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
            _ = this._catalog.freeFlowChat.chatStyleLibrary.getStyle(Number.parseInt(p, 10)).selectorPreview.clone();
            break;
          case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
            _ = this.getFigureImage(p);
            break;
          case ProductTypeEnum.PRODUCT_TYPE_HABBICON:
            _ = this.getHabbiconPreviewBitmap(p);
            if (_ == null) {
              _ = new BitmapData(40, 40, false, 9408399);
            }
            break;
        }
        if (b != null) {
          _ = b.data;
          this._pendingImageId = b.id;
        }
      } else _ = bitmapData;
      this.setImage(_, true);
      RentUtils.updateBuyCaption(unknownIHabboCatalog1, this._window.findChildByName("buy_button"));
    }
  }
  getFigureImage(e) {
    if (this._catalog == null) return null;
    let avatarImage = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) return null;
    avatarImage.setDirection(AvatarSetType.FULL, 3);
    avatarImage.appendAction(AvatarAction.EXPRESSION_WAVE);
    avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let image = avatarImage.getImage(AvatarSetType.FULL, true);
    avatarImage.dispose();
    return image;
  }
  enableGiftDialogAvatarImage(e) {
    if (this._window?.findChildByName("avatar_image") != null) {
      if (e) {
        this.updateGiftDialogAvatarImage();
      } else {
        this.updateUnknownSenderAvatarImage();
      }
    }
    let childByName = this._window?.findChildByName("message_from");
    if (childByName != null) {
      childByName.visible = e;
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
    let childByName = this._window?.findChildByName("avatar_image");
    if (childByName != null) {
      childByName.bitmap = bitmapData;
      childByName.width = bitmapData.width;
      childByName.height = bitmapData.height;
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
    let childByName = this._window.findChildByName("name_input");
    if (childByName != null) {
      if (this._userName != null) {
        this.setReceiverName(this._userName);
      } else {
        this.focusNameField();
      }
      this.updateNameHint();
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onNameInputChange);
      childByName.addEventListener(WindowMouseEvent.DOWN, this.onNameInputMouseDown);
      childByName.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onNameInputKeyUp);
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onNameInputFocus);
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onNameInputUnfocus);
    }
    let childByName2 = this._window.findChildByName("gift_card");
    if (childByName2 != null) {
      let property = this._catalog.getProperty("catalog.gift_wrapping_new.gift_card");
      if (property !== "") {
        childByName2.assetUri = `${this._catalog.getProperty("image.library.url")}Giftcards/${property}.png`;
      }
    }
    let childByName3 = this._window.findChildByName("show_face_checkbox");
    if (childByName3 != null) {
      if (this.isModerator()) {
        childByName3.visible = true;
        childByName3.select();
        childByName3.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onShowFaceSelected);
        childByName3.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onShowFaceUnselected);
      } else {
        childByName3.visible = false;
      }
    }
    let s = this._window.findChildByName("show_face_checkbox_title");
    if (s != null && !this.isModerator()) {
      s.visible = false;
    }
    this.updateGiftDialogAvatarImage();
    let o = this._window.findChildByName("message_input");
    if (o != null) {
      this.updateMessageHint();
      o.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onMessageInputChange);
      o.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onMessageInputFocus);
      o.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onMessageInputUnfocus);
    }
    let d = this._window.findChildByName("message_from");
    if (d != null) {
      let userName = this._catalog.sessionDataManager?.userName ?? "";
      let f = "catalog.gift_wrapping_new.message_from";
      this._localization.registerParameter(f, "name", userName);
      d.caption = this._localization.getLocalization(f, userName);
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
      let c = Math.floor(Math.random() * giftWrappingConfiguration.defaultStuffTypes.length);
      this._defaultStuffType = giftWrappingConfiguration.defaultStuffTypes[c];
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
  static isValentinesBox(e) {
    return e === 8;
  }
  updateGiftDialogLabels() {
    if (this._window == null || this._window.disposed) return;
    let e = this.isDefaultBoxSelected();
    let childByName = this._window.findChildByName("pick_box_title");
    if (childByName != null) {
      let d = e
        ? "catalog.gift_wrapping_new.box.default"
        : `catalog.gift_wrapping_new.box.${this._boxTypes[this._boxIndex]}`;
      childByName.text = this._localization.getLocalizationRaw(d)?.value ?? d;
    }
    let childByName2 = this._window.findChildByName("pick_box_price_title");
    if (childByName2 != null) {
      let d = e ? "catalog.gift_wrapping_new.freeprice" : "catalog.gift_wrapping_new.price";
      childByName2.text = this._localization.getLocalizationRaw(d)?.value ?? d;
    }
    let childByName3 = this._window.findChildByName("price_box_container");
    let listItemByName = childByName3?.getListItemByName("small_coin") ?? null;
    if (listItemByName != null && childByName3 != null) {
      listItemByName.visible = !e;
      childByName3.arrangeListItems();
    }
    let o = this._window.findChildByName("pick_ribbon_title");
    if (o != null) {
      let d = `catalog.gift_wrapping_new.ribbon.${this._selectedRibbonType}`;
      o.text = this._localization.getLocalizationRaw(d)?.value ?? d;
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
    let e = this._boxTypes[this._boxIndex];
    if (PurchaseConfirmationDialog.isValentinesBox(e)) {
      this._selectedRibbonType = 10;
      if (this._selectedRibbonType > this._ribbonTypes.length - 1) {
        this._selectedRibbonType = 0;
      }
    }
    let t = (e * 1e3 + this._ribbonTypes[this._selectedRibbonType]).toString();
    let r = this._selectedStuffType;
    if (this.isDefaultBoxSelected()) {
      this.enableBoxColorAndRibbonSelectors(false);
      r = this._defaultStuffType;
      t = "";
    } else {
      if (PurchaseConfirmationDialog.isValentinesBox(e)) {
        this.enableBoxColorAndRibbonSelectors(false);
      } else {
        this.enableBoxColorAndRibbonSelectors(true);
        if (e >= 3 && e <= 6) {
          this.enableBoxColorSelectors(false);
        }
      }
    }
    let furnitureImage = this._roomEngine.getFurnitureImage(r, new Vector3d(180), 64, this, 0, t);
    if (furnitureImage != null) {
      this._pendingImageId = furnitureImage.id;
      this.setImage(furnitureImage.data, true);
      this.showSuggestions(false);
      this.updateGiftDialogLabels();
    }
  }
  initColorGrid() {
    if (this._window == null || this._catalog == null) return;
    let childByName = this._window.findChildByName("color_grid");
    if (childByName == null) return;
    childByName.destroyGridItems();
    let window = this._catalog.utils.createWindow("gift_palette_item");
    if (window != null)
      for (let r of this._stuffTypes) {
        let furnitureData = this._catalog.getFurnitureData(r, ProductTypeEnum.PRODUCT_TYPE_STUFF);
        let s = window.clone();
        if (furnitureData == null || s == null) continue;
        s.addEventListener(WindowMouseEvent.CLICK, this.onColorItemClick);
        let childByName2 = s.findChildByName("color");
        if (childByName2 != null) {
          childByName2.color = furnitureData.colours[0];
          s.id = r;
          childByName.addGridItem(s);
        }
      }
  }
  giveGift() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("name_input");
    if (childByName == null) return;
    let childByName2 = this._window.findChildByName("message_input");
    let r = this.isDefaultBoxSelected();
    this._catalog.purchaseProductAsGift(
      this._pageId,
      this._offerId,
      this._extraParameter,
      childByName.caption,
      childByName2?.caption ?? "",
      r ? this._defaultStuffType : this._selectedStuffType,
      r ? 0 : this._boxTypes[this._boxIndex],
      r ? 0 : this._ribbonTypes[this._selectedRibbonType],
      this.isShowPurchaserName(),
    );
  }
  onSpendingDisclaimerClicked = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.setDisclaimerAccepted(target.isSelected);
    }
  }, "onSpendingDisclaimerClicked");
  setDisclaimerAccepted(e) {
    let childByName = this._window?.findChildByName("buy_button");
    if (childByName != null) {
      if (e) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
  }
  updateLocalizations(unknownIHabboCatalog1) {
    if (this._catalog == null) return;
    let productData = this._catalog.getProductData(unknownIHabboCatalog1.localizationId);
    let r = productData == null ? "" : productData.name;
    this._catalog.windowManager.registerLocalizationParameter(
      "catalog.purchase.confirmation.dialog.costs",
      "offer_name",
      r,
    );
  }
  addClickListener(e, callback) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  safeDisable(e) {
    this._window?.findChildByName(e)?.disable();
  }
  safeEnable(e) {
    this._window?.findChildByName(e)?.enable();
  }
  onBuyButtonClick = __name((e) => {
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
  onGiftButtonClick = __name((e) => {
    this.showGiftDialog();
    HabboTracking.getInstance().trackEventLog("Catalog", "clickConfirm", "client.buy_as_gift.clicked");
  }, "onGiftButtonClick");
  onClose = __name((e) => {
    this._catalog.resetPlacedOfferData();
    this.dispose();
  }, "onClose");
  onGiveGiftButtonClick = __name((e) => {
    this.giveGift();
    this.enableGiftButton(false);
    if (this._catalog != null) {
      this._catalog.giftReceiver = null;
      this._catalog.resetPlacedOfferData();
    }
  }, "onGiveGiftButtonClick");
  onCancelGift = __name((e) => {
    this._catalog.resetPlacedOfferData();
    this.dispose();
  }, "onCancelGift");
  onPreviousGiftWrap = __name((e) => {
    this._selectedRibbonType--;
    this.updatePreview();
  }, "onPreviousGiftWrap");
  onNextGiftWrap = __name((e) => {
    this._selectedRibbonType++;
    this.updatePreview();
  }, "onNextGiftWrap");
  onPreviousGiftBox = __name((e) => {
    this._boxIndex--;
    this.updatePreview();
  }, "onPreviousGiftBox");
  onNextGiftBox = __name((e) => {
    this._boxIndex++;
    this.updatePreview();
  }, "onNextGiftBox");
  onNameInputChange = __name((e) => {
    let target = e.target;
    if (target == null || (this.updateNameHint(), this._receiverName === target.caption)) return;
    let r = target.caption.toLowerCase();
    let a = [];
    for (let s of this._friends ?? [])
      if ((s.toLowerCase().search(r) !== -1 && a.push(s), a.length >= PurchaseConfirmationDialog.MAX_SUGGESTIONS))
        break;
    this._receiverName = target.caption;
    this.updateSuggestions(a);
  }, "onNameInputChange");
  onNameInputMouseDown = __name((e) => {
    this.showSuggestions(false);
  }, "onNameInputMouseDown");
  onNameInputKeyUp = __name((e) => {
    let t = e;
    let target = e.target;
    switch (t.keyCode) {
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
    let e = [];
    for (let t of this._friends ?? []) if ((e.push(t), e.length >= PurchaseConfirmationDialog.MAX_SUGGESTIONS)) break;
    this.updateSuggestions(e);
    this.showSuggestions(true);
    return true;
  }
  focusNameField() {
    let childByName = this._window?.findChildByName("name_input");
    if (childByName != null) {
      childByName.visible = true;
      childByName.focus();
    }
  }
  focusMessageField() {
    let childByName = this._window?.findChildByName("message_input");
    if (childByName != null) {
      childByName.visible = true;
      childByName.focus();
    }
  }
  selectHighlighted() {
    if (this._suggestionContainer == null || !this._suggestionContainer.visible) return;
    let childByName = this._suggestionContainer
      .findChildByName("suggestion_list")
      ?.getListItemAt(this._highlightIndex)
      ?.findChildByName("name_text");
    if (childByName != null) {
      this.setReceiverName(childByName.caption);
      this.showSuggestions(false);
    }
  }
  showSuggestions(e) {
    if (this._suggestionContainer != null) {
      this._suggestionContainer.visible = e;
      if (!e) {
        this.showMessageInput(true);
      }
    }
  }
  showMessageInput(e) {
    let childByName = this._window?.findChildByName("message_input");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  onMessageInputChange = __name((e) => {
    this.updateMessageHint();
  }, "onMessageInputChange");
  onNameInputFocus = __name((e) => {
    this.updateNameHint();
  }, "onNameInputFocus");
  onNameInputUnfocus = __name((e) => {
    this.updateNameHint();
  }, "onNameInputUnfocus");
  onMessageInputFocus = __name((e) => {
    this.updateMessageHint();
    this.showSuggestions(false);
  }, "onMessageInputFocus");
  onMessageInputUnfocus = __name((e) => {
    this.updateMessageHint();
  }, "onMessageInputUnfocus");
  updateNameHint() {
    let childByName = this._window?.findChildByName("name_input");
    if (childByName != null) {
      this.enableHint(
        childByName.caption == null || childByName.caption.length === 0,
        "name_input_hint",
        "catalog.gift_wrapping_new.name_hint",
      );
    }
  }
  updateMessageHint() {
    let childByName = this._window?.findChildByName("message_input");
    if (childByName != null) {
      this.enableHint(
        childByName.caption == null || childByName.caption.length === 0,
        "message_input_hint",
        "catalog.gift_wrapping_new.message_hint",
      );
    }
  }
  enableHint(e, t, r) {
    let childByName = this._window?.findChildByName(t);
    if (childByName != null) {
      childByName.text = this._localization.getLocalization(r);
      childByName.visible = e;
    }
  }
  enableRibbonSelectors(e) {
    if (this._window != null) {
      this.enableWindow(this._window.findChildByName("ribbon_prev"), e);
      this.enableWindow(this._window.findChildByName("ribbon_next"), e);
      this.enableWindow(this._window.findChildByName("pick_ribbon_title"), e);
    }
  }
  enableBoxColorAndRibbonSelectors(e) {
    this.enableBoxColorSelectors(e);
    this.enableRibbonSelectors(e);
  }
  enableBoxColorSelectors(e) {
    if (this._window != null) {
      this.enableWindow(this._window.findChildByName("box_color_title"), e);
      this.enableWindow(this._window.findChildByName("color_picker_container"), e);
    }
  }
  enableWindow(windowModel, t) {
    if (windowModel != null && (this.enableElement(windowModel, t), !!this.isWindowContainer(windowModel)))
      for (let i = 0; i < windowModel.numChildren; i++) {
        let a = windowModel.getChildAt(i);
        if (a != null) {
          this.enableElement(a, t);
          if (this.isWindowContainer(a)) {
            this.enableWindow(a, t);
          }
        }
      }
  }
  enableElement(windowModel, t) {
    if (t) {
      windowModel.blend = 1;
      windowModel.enable();
    } else {
      windowModel.blend = 0.5;
      windowModel.disable();
    }
  }
  updateSuggestions(e) {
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
    let childByName = this._suggestionContainer.findChildByName("suggestion_list");
    if (childByName == null) return;
    childByName.removeListItems();
    if (e.length === 0) {
      this.showSuggestions(false);
      return;
    }
    this.showSuggestions(true);
    let r = 0;
    for (let a of e) {
      let s = this._suggestionTemplate.clone();
      if (s == null) continue;
      s.addEventListener(WindowMouseEvent.CLICK, this.onSuggestionsClick);
      s.addEventListener(WindowMouseEvent.OVER, this.onSuggestionsMouseOver);
      let childByName2 = s.findChildByName("name_text");
      if (childByName2 != null) {
        childByName2.text = a;
        if (this._receiverName.length > 0) {
          let d = a.toLowerCase().search(this._receiverName.toLowerCase());
          if (d !== -1) {
            let textFormat = childByName2.getTextFormat();
            textFormat.bold = true;
            childByName2.setTextFormat(textFormat, d, Math.min(d + this._receiverName.length, a.length));
          }
        }
        childByName.addListItem(s);
      }
      s.color = this.getColor(r);
      r++;
    }
    this.showMessageInput(e.length < 2);
    this.highlightSuggestion(0);
  }
  onSuggestionsClick = __name((e) => {
    let childByName = e.target?.findChildByName("name_text");
    if (childByName != null) {
      this.setReceiverName(childByName.text);
      this.showSuggestions(false);
    }
  }, "onSuggestionsClick");
  onSuggestionsMouseOver = __name((e) => {
    let target = e.target;
    let childByName = this._suggestionContainer?.findChildByName("suggestion_list");
    if (!(target == null || childByName == null)) {
      this.highlightSuggestion(childByName.getListItemIndex(target));
    }
  }, "onSuggestionsMouseOver");
  highlightSuggestion(highlightIndex) {
    if (this._suggestionContainer == null) return;
    let childByName = this._suggestionContainer.findChildByName("suggestion_list");
    if (childByName == null) return;
    let r = childByName.getListItemAt(this._highlightIndex);
    if (r != null) {
      r.color = this.getColor(this._highlightIndex);
    }
    this._highlightIndex = highlightIndex;
    if (this._highlightIndex < 0) {
      this._highlightIndex = childByName.numListItems - 1;
    }
    if (this._highlightIndex >= childByName.numListItems) {
      this._highlightIndex = 0;
    }
    let a = childByName.getListItemAt(this._highlightIndex);
    if (a != null) {
      a.color = PurchaseConfirmationDialog.SUGGESTION_COLOR_HIGHLIGHT;
    }
  }
  getColor(e) {
    return e % 2 === 0
      ? PurchaseConfirmationDialog.SUGGESTION_COLOR_EVEN
      : PurchaseConfirmationDialog.SUGGESTION_COLOR_ODD;
  }
  setReceiverName(e) {
    let childByName = this._window?.findChildByName("name_input");
    if (childByName != null) {
      childByName.caption = e;
      this.updateNameHint();
      this.focusMessageField();
    }
  }
  onColorItemClick = __name((e) => {
    let target = e.target;
    if (target != null) {
      this._selectedStuffType = target.id;
      this.updateColorGrid();
      this.updatePreview();
    }
  }, "onColorItemClick");
  updateColorGrid() {
    let childByName = this._window?.findChildByName("color_grid");
    if (childByName != null)
      for (let i = 0; i < childByName.numGridItems; i++) {
        let r = childByName.getGridItemAt(i);
        let childByName2 = r?.findChildByName("selection");
        if (childByName2 != null && r != null) {
          childByName2.visible = r.id === this._selectedStuffType;
        }
      }
  }
  onShowFaceSelected = __name((e) => {
    this.enableGiftDialogAvatarImage(true);
    this.updateGiftDialogAvatarImage();
  }, "onShowFaceSelected");
  onShowFaceUnselected = __name((e) => {
    this.enableGiftDialogAvatarImage(false);
  }, "onShowFaceUnselected");
  alertHandler = __name((e) => {
    e.dispose();
    this.enableGiftButton(true);
  }, "alertHandler");
  enableGiftButton(e) {
    let childByName = this._window?.findChildByName("give_gift_button");
    if (childByName != null) {
      if (e) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
  }
  isWindowContainer(e) {
    return typeof e.numChildren == "number";
  }
  hideRaffle() {
    let childByName = this._window?.findChildByName("raffle_container");
    if (childByName != null && childByName.visible) {
      childByName.visible = false;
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
    let childByName = this._window?.findChildByName("raffle_text");
    if (childByName == null) return;
    let t = this._localization.getLocalization("catalog.purchase.confirmation.dialog.raffling");
    for (let i = 0; i < this._raffleDotCount; i++) t += ".";
    childByName.text = t;
  }
  getHabbiconPreviewBitmap(e) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(Number(e) | 0, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
};
