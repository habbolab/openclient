var PurchaseConfirmationDialog = class PurchaseConfirmationDialog {
  constructor(e, t) {
    this._localization = e;
    this._assets = t;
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
  showOffer(e, t, r, a, s, o, d, c, f, l) {
    this._catalog = e;
    this._roomEngine = t;
    this._offerId = r.offerId;
    this._pageId = a;
    this._extraParameter = s;
    this._stuffData = d;
    this._friends = c;
    this._userName = f;
    this._quantity = o;
    if (r instanceof Offer && r.product != null) {
      this._productType = r.product.productType;
      this._habbiconId =
        this._productType === ProductTypeEnum.PRODUCT_TYPE_HABBICON ? Number(r.product.extraParam) | 0 : 0;
    } else if (r instanceof ClubBuyOfferData || HabboCatalogUtils.buildersClub(r.localizationId))
      this._productType = ProductTypeEnum.PRODUCT_TYPE_CLUB;
    else if (r instanceof GameTokensOffer) this._productType = ProductTypeEnum.PRODUCT_TYPE_GAME_TOKEN;
    else if (r instanceof MintTokenPurchaseOffer) this._productType = ProductTypeEnum.PRODUCT_TYPE_MINT_TOKEN;
    else if (r instanceof NftStorePurchaseOffer) {
      this._productType = ProductTypeEnum.PRODUCT_TYPE_NFT;
      this._nftProductCode = r.productCode;
    } else return;
    this.showConfirmationDialog(r, l);
    this._catalog.syncPlacedOfferWithPurchase(r);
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
  imageReady(e, t) {
    if (e === this._pendingImageId) {
      this._pendingImageId = 0;
      this.setImage(t, true);
    }
  }
  imageFailed(e) {}
  getAvatarFaceBitmap(e) {
    if (this._catalog == null || this._catalog.avatarRenderManager_ == null) return null;
    let t = null;
    let r = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (r != null) {
      t = r.getCroppedImage(AvatarSetType.HEAD);
      r.dispose();
    }
    return t;
  }
  avatarImageReady(e) {
    if (this._catalog == null || this._window == null || this._window.disposed || this.disposed) return;
    if (e === this._catalog.sessionDataManager.figure) {
      this.updateGiftDialogAvatarImage();
    }
    let t = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (t == null) return;
    t.setDirection(AvatarSetType.FULL, 3);
    t.appendAction(AvatarAction.EXPRESSION_WAVE);
    t.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let r = t.getImage(AvatarSetType.FULL, true);
    t.dispose();
    this.setImage(r, true);
  }
  ltdRaffleStarted() {
    let e = this._window?.findChildByName("raffle_container");
    if (e != null) {
      e.visible = true;
    }
    this._raffleDotCount = 1;
    this.updateDots();
    this._raffleTimer = new Timer(150);
    this._raffleTimer.addEventListener(TimerEvent.TIMER, this.onRaffleTimerTick);
    this._raffleTimer.start();
  }
  ltdRaffleEnded() {
    if (!this._disposed) {
      let e = this._window?.findChildByName("raffle_container");
      if (e != null) {
        e.visible = false;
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
    let e = this._window?.findChildByName("buy_button");
    if (!(e == null || this._window == null)) {
      e.removeEventListener(WindowMouseEvent.CLICK, this.onBuyButtonClick);
      e.addEventListener(WindowMouseEvent.CLICK, this.onGiftButtonClick);
      e.caption = "${catalog.purchase_confirmation.gift}";
      this._window.caption = "${catalog.purchase_confirmation.gift.title}";
    }
  }
  setImage(e, t) {
    if (this._window == null || e == null || this.disposed) return;
    let r = this.getIconWrapper();
    if (r == null) return;
    r.bitmap?.dispose();
    r.bitmap = null;
    r.bitmap = new BitmapData(r.width, r.height, true, 0);
    let a = Math.trunc((r.width - e.width) * 0.5);
    let s = Math.trunc((r.height - e.height) * 0.5);
    r.bitmap.draw(e, new FlashMatrix(1, 0, 0, 1, a, s));
    if (t) {
      e.dispose();
    }
  }
  showConfirmationDialog(e, t) {
    if (
      this._catalog == null ||
      (this._window?.dispose(),
      (this._window = this._catalog.utils.createWindow("purchase_confirmation", 2)),
      this._window == null)
    )
      return;
    this._window.color = e instanceof MintTokenPurchaseOffer || e instanceof NftStorePurchaseOffer ? 2763306 : 4296112;
    this.updateLocalizations(e);
    let r = this._window.findChildByName("purchase_cost_box");
    if (r != null) {
      this._catalog.utils.showPriceInContainer(r, e, this._quantity);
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
    let a = this._window.findChildByName("product_name");
    if (a != null) {
      let b = this._catalog.getProductData(e.localizationId);
      a.text = b == null ? e.localizationId : b.name;
    }
    let s = this._window.findChildByName("quantity");
    if (s != null) {
      if (this._catalog.multiplePurchaseEnabled && this._quantity > 1) {
        s.text = `X ${this._quantity}`;
      } else {
        this._window.findChildByName("properties_itemlist")?.removeListItem(s);
      }
    }
    let o = this._window.findChildByName("freeQuantity");
    if (o != null && ((o.visible = false), this._catalog.bundleDiscountEnabled)) {
      let b = this._catalog.utils.getDiscountItemsCount(this._quantity);
      o.visible = b > 0;
      this._catalog.localization?.registerParameter("shop.bonus.items.count", "amount", b.toString());
    }
    let d = this._window.findChildByName("nft_image");
    let c = d?.widget;
    if (e instanceof NftStorePurchaseOffer) {
      c.productInfo = new RenderableShopNftItem(e.productInfo);
      return;
    } else {
      if (d != null) {
        d.visible = false;
      }
      c?.clearPreviewer();
    }
    if (this.getIconWrapper() == null) return;
    let l = false;
    if (ProductImageConfiguration.hasProductImage(e.localizationId)) {
      let b = ProductImageConfiguration.PRODUCT_IMAGES[e.localizationId];
      let _ = this._assets.getAssetByName(b);
      if (_ != null) {
        this.setImage(_.content, false);
        l = true;
      }
    }
    if (!l && (e.product != null || e instanceof MintTokenPurchaseOffer)) {
      let b = null;
      let _ = null;
      let u = 0;
      let p = "";
      if (e instanceof Offer && e.product != null) {
        u = e.product.productClassId;
        p = e.product.extraParam;
      }
      if (t == null) {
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
      } else _ = t;
      this.setImage(_, true);
      RentUtils.updateBuyCaption(e, this._window.findChildByName("buy_button"));
    }
  }
  getFigureImage(e) {
    if (this._catalog == null) return null;
    let t = this._catalog.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (t == null) return null;
    t.setDirection(AvatarSetType.FULL, 3);
    t.appendAction(AvatarAction.EXPRESSION_WAVE);
    t.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
    let r = t.getImage(AvatarSetType.FULL, true);
    t.dispose();
    return r;
  }
  enableGiftDialogAvatarImage(e) {
    if (this._window?.findChildByName("avatar_image") != null) {
      if (e) {
        this.updateGiftDialogAvatarImage();
      } else {
        this.updateUnknownSenderAvatarImage();
      }
    }
    let r = this._window?.findChildByName("message_from");
    if (r != null) {
      r.visible = e;
    }
  }
  updateGiftDialogAvatarImage() {
    if (this._catalog == null) return;
    let e = this.getAvatarFaceBitmap(this._catalog.sessionDataManager.figure);
    if (e != null) {
      this.updateAvatarImage(e);
    }
  }
  updateUnknownSenderAvatarImage() {
    let t = this._assets.getAssetByName("gift_incognito")?.content;
    if (t != null) {
      this.updateAvatarImage(t.clone());
    }
  }
  updateAvatarImage(e) {
    let t = this._window?.findChildByName("avatar_image");
    if (t != null) {
      t.bitmap = e;
      t.width = e.width;
      t.height = e.height;
    }
  }
  showGiftDialog() {
    this._window?.dispose();
    let e = this._catalog?.giftWrappingConfiguration ?? null;
    if (
      this._catalog == null ||
      e == null ||
      ((this._window = this._catalog.utils.createWindow("gift_wrapping")), this._window == null)
    )
      return;
    this._window.center();
    this.addClickListener("give_gift_button", this.onGiveGiftButtonClick);
    this.addClickListener("cancel_link_region", this.onCancelGift);
    this.addClickListener("header_button_close", this.onCancelGift);
    let t = this._window.findChildByName("name_input");
    if (t != null) {
      if (this._userName != null) {
        this.setReceiverName(this._userName);
      } else {
        this.focusNameField();
      }
      this.updateNameHint();
      t.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onNameInputChange);
      t.addEventListener(WindowMouseEvent.DOWN, this.onNameInputMouseDown);
      t.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onNameInputKeyUp);
      t.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onNameInputFocus);
      t.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onNameInputUnfocus);
    }
    let r = this._window.findChildByName("gift_card");
    if (r != null) {
      let c = this._catalog.getProperty("catalog.gift_wrapping_new.gift_card");
      if (c !== "") {
        r.assetUri = `${this._catalog.getProperty("image.library.url")}Giftcards/${c}.png`;
      }
    }
    let a = this._window.findChildByName("show_face_checkbox");
    if (a != null) {
      if (this.isModerator()) {
        a.visible = true;
        a.select();
        a.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onShowFaceSelected);
        a.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onShowFaceUnselected);
      } else {
        a.visible = false;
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
      let c = this._catalog.sessionDataManager?.userName ?? "";
      let f = "catalog.gift_wrapping_new.message_from";
      this._localization.registerParameter(f, "name", c);
      d.caption = this._localization.getLocalization(f, c);
    }
    this.addClickListener("ribbon_prev", this.onPreviousGiftWrap);
    this.addClickListener("ribbon_next", this.onNextGiftWrap);
    this.addClickListener("box_prev", this.onPreviousGiftBox);
    this.addClickListener("box_next", this.onNextGiftBox);
    this._localization.registerParameter("catalog.gift_wrapping_new.price", "price", e.price.toString());
    this._defaultStuffType = 0;
    this._stuffTypes = e.stuffTypes.slice();
    this._boxTypes = e.boxTypes.slice();
    this._ribbonTypes = e.ribbonTypes.slice();
    if (e.defaultStuffTypes.length > 0) {
      let c = Math.floor(Math.random() * e.defaultStuffTypes.length);
      this._defaultStuffType = e.defaultStuffTypes[c];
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
    let t = this._window.findChildByName("pick_box_title");
    if (t != null) {
      let d = e
        ? "catalog.gift_wrapping_new.box.default"
        : `catalog.gift_wrapping_new.box.${this._boxTypes[this._boxIndex]}`;
      t.text = this._localization.getLocalizationRaw(d)?.value ?? d;
    }
    let r = this._window.findChildByName("pick_box_price_title");
    if (r != null) {
      let d = e ? "catalog.gift_wrapping_new.freeprice" : "catalog.gift_wrapping_new.price";
      r.text = this._localization.getLocalizationRaw(d)?.value ?? d;
    }
    let a = this._window.findChildByName("price_box_container");
    let s = a?.getListItemByName("small_coin") ?? null;
    if (s != null && a != null) {
      s.visible = !e;
      a.arrangeListItems();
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
    let s = this._roomEngine.getFurnitureImage(r, new Vector3d(180), 64, this, 0, t);
    if (s != null) {
      this._pendingImageId = s.id;
      this.setImage(s.data, true);
      this.showSuggestions(false);
      this.updateGiftDialogLabels();
    }
  }
  initColorGrid() {
    if (this._window == null || this._catalog == null) return;
    let e = this._window.findChildByName("color_grid");
    if (e == null) return;
    e.destroyGridItems();
    let t = this._catalog.utils.createWindow("gift_palette_item");
    if (t != null)
      for (let r of this._stuffTypes) {
        let a = this._catalog.getFurnitureData(r, ProductTypeEnum.PRODUCT_TYPE_STUFF);
        let s = t.clone();
        if (a == null || s == null) continue;
        s.addEventListener(WindowMouseEvent.CLICK, this.onColorItemClick);
        let o = s.findChildByName("color");
        if (o != null) {
          o.color = a.colours[0];
          s.id = r;
          e.addGridItem(s);
        }
      }
  }
  giveGift() {
    if (this._window == null) return;
    let e = this._window.findChildByName("name_input");
    if (e == null) return;
    let t = this._window.findChildByName("message_input");
    let r = this.isDefaultBoxSelected();
    this._catalog.purchaseProductAsGift(
      this._pageId,
      this._offerId,
      this._extraParameter,
      e.caption,
      t?.caption ?? "",
      r ? this._defaultStuffType : this._selectedStuffType,
      r ? 0 : this._boxTypes[this._boxIndex],
      r ? 0 : this._ribbonTypes[this._selectedRibbonType],
      this.isShowPurchaserName(),
    );
  }
  onSpendingDisclaimerClicked = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.setDisclaimerAccepted(t.isSelected);
    }
  }, "onSpendingDisclaimerClicked");
  setDisclaimerAccepted(e) {
    let t = this._window?.findChildByName("buy_button");
    if (t != null) {
      if (e) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
  updateLocalizations(e) {
    if (this._catalog == null) return;
    let t = this._catalog.getProductData(e.localizationId);
    let r = t == null ? "" : t.name;
    this._catalog.windowManager.registerLocalizationParameter(
      "catalog.purchase.confirmation.dialog.costs",
      "offer_name",
      r,
    );
  }
  addClickListener(e, t) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, t);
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
    let t = e.target;
    if (t == null || (this.updateNameHint(), this._receiverName === t.caption)) return;
    let r = t.caption.toLowerCase();
    let a = [];
    for (let s of this._friends ?? [])
      if ((s.toLowerCase().search(r) !== -1 && a.push(s), a.length >= PurchaseConfirmationDialog.MAX_SUGGESTIONS))
        break;
    this._receiverName = t.caption;
    this.updateSuggestions(a);
  }, "onNameInputChange");
  onNameInputMouseDown = __name((e) => {
    this.showSuggestions(false);
  }, "onNameInputMouseDown");
  onNameInputKeyUp = __name((e) => {
    let t = e;
    let r = e.target;
    switch (t.keyCode) {
      case 38:
        this.highlightSuggestion(this._highlightIndex - 1);
        break;
      case 40:
        this.highlightSuggestion(this._highlightIndex + 1);
        if (
          r != null &&
          r.caption.length === 0 &&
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
    let e = this._window?.findChildByName("name_input");
    if (e != null) {
      e.visible = true;
      e.focus();
    }
  }
  focusMessageField() {
    let e = this._window?.findChildByName("message_input");
    if (e != null) {
      e.visible = true;
      e.focus();
    }
  }
  selectHighlighted() {
    if (this._suggestionContainer == null || !this._suggestionContainer.visible) return;
    let r = this._suggestionContainer
      .findChildByName("suggestion_list")
      ?.getListItemAt(this._highlightIndex)
      ?.findChildByName("name_text");
    if (r != null) {
      this.setReceiverName(r.caption);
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
    let t = this._window?.findChildByName("message_input");
    if (t != null) {
      t.visible = e;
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
    let e = this._window?.findChildByName("name_input");
    if (e != null) {
      this.enableHint(
        e.caption == null || e.caption.length === 0,
        "name_input_hint",
        "catalog.gift_wrapping_new.name_hint",
      );
    }
  }
  updateMessageHint() {
    let e = this._window?.findChildByName("message_input");
    if (e != null) {
      this.enableHint(
        e.caption == null || e.caption.length === 0,
        "message_input_hint",
        "catalog.gift_wrapping_new.message_hint",
      );
    }
  }
  enableHint(e, t, r) {
    let a = this._window?.findChildByName(t);
    if (a != null) {
      a.text = this._localization.getLocalization(r);
      a.visible = e;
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
  enableWindow(e, t) {
    if (e != null && (this.enableElement(e, t), !!this.isWindowContainer(e)))
      for (let r = 0; r < e.numChildren; r++) {
        let a = e.getChildAt(r);
        if (a != null) {
          this.enableElement(a, t);
          if (this.isWindowContainer(a)) {
            this.enableWindow(a, t);
          }
        }
      }
  }
  enableElement(e, t) {
    if (t) {
      e.blend = 1;
      e.enable();
    } else {
      e.blend = 0.5;
      e.disable();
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
    let t = this._suggestionContainer.findChildByName("suggestion_list");
    if (t == null) return;
    t.removeListItems();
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
      let o = s.findChildByName("name_text");
      if (o != null) {
        o.text = a;
        if (this._receiverName.length > 0) {
          let d = a.toLowerCase().search(this._receiverName.toLowerCase());
          if (d !== -1) {
            let c = o.getTextFormat();
            c.bold = true;
            o.setTextFormat(c, d, Math.min(d + this._receiverName.length, a.length));
          }
        }
        t.addListItem(s);
      }
      s.color = this.getColor(r);
      r++;
    }
    this.showMessageInput(e.length < 2);
    this.highlightSuggestion(0);
  }
  onSuggestionsClick = __name((e) => {
    let t = e.target?.findChildByName("name_text");
    if (t != null) {
      this.setReceiverName(t.text);
      this.showSuggestions(false);
    }
  }, "onSuggestionsClick");
  onSuggestionsMouseOver = __name((e) => {
    let t = e.target;
    let r = this._suggestionContainer?.findChildByName("suggestion_list");
    if (!(t == null || r == null)) {
      this.highlightSuggestion(r.getListItemIndex(t));
    }
  }, "onSuggestionsMouseOver");
  highlightSuggestion(e) {
    if (this._suggestionContainer == null) return;
    let t = this._suggestionContainer.findChildByName("suggestion_list");
    if (t == null) return;
    let r = t.getListItemAt(this._highlightIndex);
    if (r != null) {
      r.color = this.getColor(this._highlightIndex);
    }
    this._highlightIndex = e;
    if (this._highlightIndex < 0) {
      this._highlightIndex = t.numListItems - 1;
    }
    if (this._highlightIndex >= t.numListItems) {
      this._highlightIndex = 0;
    }
    let a = t.getListItemAt(this._highlightIndex);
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
    let t = this._window?.findChildByName("name_input");
    if (t != null) {
      t.caption = e;
      this.updateNameHint();
      this.focusMessageField();
    }
  }
  onColorItemClick = __name((e) => {
    let t = e.target;
    if (t != null) {
      this._selectedStuffType = t.id;
      this.updateColorGrid();
      this.updatePreview();
    }
  }, "onColorItemClick");
  updateColorGrid() {
    let e = this._window?.findChildByName("color_grid");
    if (e != null)
      for (let t = 0; t < e.numGridItems; t++) {
        let r = e.getGridItemAt(t);
        let a = r?.findChildByName("selection");
        if (a != null && r != null) {
          a.visible = r.id === this._selectedStuffType;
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
    let t = this._window?.findChildByName("give_gift_button");
    if (t != null) {
      if (e) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
  isWindowContainer(e) {
    return typeof e.numChildren == "number";
  }
  hideRaffle() {
    let e = this._window?.findChildByName("raffle_container");
    if (e != null && e.visible) {
      e.visible = false;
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
    let e = this._window?.findChildByName("raffle_text");
    if (e == null) return;
    let t = this._localization.getLocalization("catalog.purchase.confirmation.dialog.raffling");
    for (let r = 0; r < this._raffleDotCount; r++) t += ".";
    e.text = t;
  }
  getHabbiconPreviewBitmap(e) {
    let t = HabbiconAssetManager.getPreviewBitmap(Number(e) | 0, false);
    return t != null ? t.clone() : null;
  }
};
