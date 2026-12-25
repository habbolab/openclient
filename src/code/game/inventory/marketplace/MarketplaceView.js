var MarketplaceView = class MarketplaceView {
  constructor(model, windowManager, assetSource, roomEngine, localization, inventoryComponent) {
    this._model = model;
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
    this._localization = localization;
    this._inventoryComponent = inventoryComponent;
  }
  static {
    __name(this, "MarketplaceView");
  }
  static MAX_RECIPIENT_OPTIONS = 6;
  _view = null;
  _confirmWindow = null;
  _disposed = false;
  _marketplaceViewPendingImageId = 0;
  _offerPrice = 1;
  _furniName = "";
  _suggestedPrice = 0;
  _amountEnabled = true;
  _recipients = [];
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._model = null;
      this._windowManager = null;
      this._assetSource = null;
      this._roomEngine = null;
      this._localization = null;
      this._inventoryComponent = null;
      this.closeBuyTokensWindow();
      this._disposed = true;
    }
  }
  showBuyTokens() {
    this._confirmWindow?.bringToFront();
  }
  closeBuyTokensWindow() {
    let confirmWindow = this._confirmWindow;
    this._confirmWindow = null;
    confirmWindow?.dispose();
    this.disposeView();
  }
  showBuyTokensWindow(price, tokenCount) {
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "price", String(price));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "count", String(tokenCount));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "free", String(tokenCount - 1));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.buy", "price", String(price));
    this._view = this.createWindow("buy_marketplace_tokens_xml");
    if (this._view != null) {
      this._view.procedure = (windowEvent, target) => this.clickHandler(windowEvent, target);
      this._view.center();
    }
  }
  showMakeOffer(furnitureItem, maxAmount) {
    this.showOffer(furnitureItem, maxAmount, "make_marketplace_offer_xml", true);
  }
  showMakeNftOffer(furnitureItem) {
    this.showOffer(furnitureItem, 1, "make_nft_marketplace_offer_xml", false);
  }
  showOffer(furnitureItem, maxAmount, layoutName, amountEnabled) {
    if (
      furnitureItem == null ||
      this._localization == null ||
      this._roomEngine == null ||
      this._model == null ||
      ((this._amountEnabled = amountEnabled),
      (this._offerPrice = Math.max(1, Math.trunc(maxAmount))),
      (this._recipients = []),
      this._amountEnabled &&
        this._localization.registerParameter("sellinmarketplace.amount", "max_amount", String(this._offerPrice)),
      (this._view = this.createWindow(layoutName)),
      this._view == null)
    )
      return;
    this.showNoCredits();
    let priceInput = this._view.findChildByName("price_input");
    if (priceInput != null) {
      priceInput.restrict = "0-9";
    }
    let amountInput = this._view.findChildByName("amount_input");
    if (this._amountEnabled && amountInput != null) {
      amountInput.restrict = "0-9";
      amountInput.text = "1";
    }
    this.checkPrice();
    this._localization.registerParameter(
      "inventory.marketplace.make_offer.expiration_info_days",
      "days",
      String(this._model.expirationDays),
    );
    this._localization.registerParameter(
      "inventory.marketplace.make_offer.min_price",
      "minprice",
      String(this._model.offerMinPrice),
    );
    this._localization.registerParameter(
      "inventory.marketplace.make_offer.max_price",
      "maxprice",
      String(this._model.offerMaxPrice),
    );
    if (this._model.isNftOffer) {
      this._model.getNftItemStats();
    } else {
      this._model.getItemStats();
    }
    let backgroundColor = 4293848814;
    let furniImage = null;
    if (furnitureItem.isWallItem) {
      furniImage = this._roomEngine.getWallItemImage(
        furnitureItem.type,
        new Vector3d(90, 0, 0),
        64,
        this,
        backgroundColor,
        furnitureItem.stuffData.getLegacyString(),
      );
    } else {
      furniImage = this._roomEngine.getFurnitureImage(
        furnitureItem.type,
        new Vector3d(90, 0, 0),
        64,
        this,
        backgroundColor,
        String(furnitureItem.extra),
      );
    }
    if (furniImage == null) return;
    this._marketplaceViewPendingImageId = furniImage.id;
    this.setFurniImage(furniImage.data);
    let nameKey = furnitureItem.isWallItem
      ? `wallItem.name.${furnitureItem.type}`
      : `roomItem.name.${furnitureItem.type}`;
    let descriptionKey = furnitureItem.isWallItem
      ? `wallItem.desc.${furnitureItem.type}`
      : `roomItem.desc.${furnitureItem.type}`;
    if (furnitureItem.category === FurniCategory.POSTER) {
      nameKey = `poster_${furnitureItem.stuffData.getLegacyString()}_name`;
      descriptionKey = `poster_${furnitureItem.stuffData.getLegacyString()}_desc`;
    }
    this._furniName = this._localization.getLocalization(nameKey, nameKey);
    this.setText("furni_name", `\${${nameKey}}`);
    this.setText("furni_desc", `\${${descriptionKey}}`);
    this._view.procedure = (windowEvent, target) => this.clickHandler(windowEvent, target);
    this._view.center();
    this.resetPriceStats();
    if (furnitureItem.stuffData.uniqueSerialNumber > 0) {
      let uniqueItemOverlayWidget = this._view.findChildByName("unique_item_overlay_widget");
      if (uniqueItemOverlayWidget?.widget != null) {
        uniqueItemOverlayWidget.visible = true;
        let widget = uniqueItemOverlayWidget.widget;
        widget.serialNumber = furnitureItem.stuffData.uniqueSerialNumber;
        widget.seriesSize = furnitureItem.stuffData.uniqueSeriesSize;
      }
    }
    if (furnitureItem.stuffData.rarityLevel >= 0) {
      let rarityItemOverlayWidget = this._view.findChildByName("rarity_item_overlay_widget");
      if (rarityItemOverlayWidget?.widget != null) {
        rarityItemOverlayWidget.visible = true;
        let widget = rarityItemOverlayWidget.widget;
        widget.rarityLevel = furnitureItem.stuffData.rarityLevel;
      }
    }
  }
  showNoCredits() {
    let offerRecipient = this._view?.findChildByName("offer_recipient");
    let recipientSearch = this._view?.findChildByName("recipient_search");
    if (!(offerRecipient instanceof DropMenuController) || !recipientSearch || !this._localization) return;
    let friends = [...(this._inventoryComponent?.friendList?.getFriends() ?? [])].sort((friendA, friendB) =>
      friendA.name.localeCompare(friendB.name),
    );
    let localization = this._localization.getLocalization("shop.marketplace.public.offer", "Public offer");
    let selectFriendText = this._localization.getLocalization("sellinmarketplace.select_friend", "Select a friend");
    let noFriendsFoundText = this._localization.getLocalization("friendlist.search.nofriendsfound", "No friends found");
    let updateRecipientOptions = __name((selectFirst) => {
      let previousRecipient = this._recipients[offerRecipient.selection];
      let searchText = recipientSearch.text.trim().toLowerCase();
      let matches = friends.filter((friend) => friend.name.toLowerCase().includes(searchText));
      let exactMatch = matches.find((friend) => friend.name.toLowerCase() === searchText);
      let options = (
        exactMatch ? [exactMatch, ...matches.filter((friend) => friend.id !== exactMatch.id)] : matches
      ).slice(0, MarketplaceView.MAX_RECIPIENT_OPTIONS);
      this._recipients = searchText ? options : [null, ...options];
      offerRecipient.caption = this._recipients.length ? selectFriendText : noFriendsFoundText;
      offerRecipient.populate(this._recipients.map((friend) => friend?.name ?? localization));
      offerRecipient.selection = selectFirst ? 0 : this._recipients.findIndex((friend) => friend === previousRecipient);
    }, "updateRecipientOptions");
    offerRecipient.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => {
      let recipient = this._recipients[offerRecipient.selection];
      let text = offerRecipient.caption;
      if (recipient === null) {
        text = "${inventory.marketplace.make_offer.expiration_info_days}";
      }
      if (recipient) {
        text = this.getOfferedToText(recipient.name);
      }
      this.setText("expiration_info", text);
      this.checkPrice();
    });
    updateRecipientOptions(true);
    recipientSearch.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => updateRecipientOptions(false));
  }
  showNotEnoughCredits(price) {
    this._localization?.registerParameter("inventory.marketplace.no_credits.info", "price", String(price));
    this._view = this.createWindow("marketplace_no_credits_xml");
    if (this._view != null) {
      this._view.procedure = (windowEvent, target) => this.clickHandler(windowEvent, target);
      this._view.center();
    }
  }
  showResult(result) {
    let title =
      result === 1 ? "${inventory.marketplace.result.title.success}" : "${inventory.marketplace.result.title.failure}";
    let message =
      result === 5 ? "${shop.marketplace.item.not.tradeable}" : `\${inventory.marketplace.result.${result}}`;
    this.showAlert(title, message);
  }
  showAlert(title, message) {
    this._windowManager?.alert(title, message, 0, (alertWindow) => alertWindow?.dispose());
  }
  updateItemStats(marketplaceItemStats, averagePricePeriod) {
    if (this._view == null || this._localization == null || marketplaceItemStats == null) return;
    this._suggestedPrice = marketplaceItemStats.suggestedPrice;
    this.updatePriceStatLine(
      "average_price",
      "inventory.marketplace.make_offer.average_price",
      marketplaceItemStats.averagePrice,
      averagePricePeriod,
    );
    this.updatePriceStatLine(
      "lowest_price",
      "inventory.marketplace.make_offer.lowest_price",
      marketplaceItemStats.lowestCurrentPrice,
    );
    this.updatePriceStatLine(
      "suggested_price",
      "inventory.marketplace.make_offer.suggested_price",
      marketplaceItemStats.suggestedPrice,
    );
    let copySuggestedPriceButton = this._view.findChildByName("copy_suggested_price_button");
    if (copySuggestedPriceButton != null) {
      copySuggestedPriceButton.visible = marketplaceItemStats.suggestedPrice > 0;
    }
  }
  imageReady(imageId, bitmapData) {
    if (this._marketplaceViewPendingImageId === imageId) {
      this.setFurniImage(bitmapData);
    }
  }
  imageFailed(imageId) {}
  disposeView() {
    if (this._view != null) {
      this._view.dispose();
      this._view = null;
    }
  }
  setFurniImage(bitmapData) {
    if (bitmapData == null || this._view == null) return;
    let furniImage = this._view.findChildByName("furni_image");
    if (furniImage == null) return;
    let centeredBitmapData = new BitmapData(furniImage.width, furniImage.height, true, 0);
    let offsetX = (centeredBitmapData.width - bitmapData.width) * 0.5;
    let offsetY = (centeredBitmapData.height - bitmapData.height) * 0.5;
    centeredBitmapData.draw(bitmapData, new FlashMatrix(1, 0, 0, 1, offsetX, offsetY));
    furniImage.bitmap = centeredBitmapData;
  }
  setText(windowName, text) {
    let textWindow = this._view?.findChildByName(windowName);
    if (textWindow != null) {
      textWindow.text = text;
    }
  }
  showConfirmation(price, amount, recipient) {
    if (this._localization == null || this._windowManager == null || this._model == null || this._confirmWindow != null)
      return;
    let isNftOffer = this._model.isNftOffer;
    let finalPrice = this.calculateFinalPrice(price);
    let infoKey = "inventory.marketplace.confirm_offer.info";
    let displayPrice = finalPrice;
    let confirmText;
    let localization = this._localization.getLocalization(
      isNftOffer ? "inventory.marketplace.currency.emeralds" : "catalog.marketplace.offer.credits",
    );
    if (this._amountEnabled && amount > 1) {
      infoKey = "inventory.marketplace.confirm_offer.info.multiple";
      displayPrice = price;
    }
    if (isNftOffer) {
      infoKey = "inventory.marketplace.confirm_offer.info.emeralds";
    }
    if (amount > 1) {
      confirmText = this._localization.getLocalizationWithParams(
        infoKey,
        infoKey,
        "amount",
        String(amount),
        "furniname",
        this._furniName,
        "price",
        String(displayPrice),
        "total",
        String(finalPrice * amount),
        "currency",
        localization,
      );
    } else {
      confirmText = this._localization.getLocalizationWithParams(
        infoKey,
        infoKey,
        "furniname",
        this._furniName,
        "price",
        String(displayPrice),
        "currency",
        localization,
      );
    }
    if (recipient != null) {
      confirmText +=
        `

` + this.getOfferedToText(recipient.name);
    }
    let confirmTitle = this._localization.getLocalization(
      "inventory.marketplace.confirm_offer.title",
      "inventory.marketplace.confirm_offer.title",
    );
    let recipientId = recipient?.id ?? null;
    this._confirmWindow = this._windowManager.confirm(confirmTitle, confirmText, 0, (dialog, windowEvent) => {
      if (!(dialog == null || dialog !== this._confirmWindow || this._model == null)) {
        this._confirmWindow = null;
        dialog.dispose();
        if (windowEvent?.type !== WindowEvent.WINDOW_EVENT_OK) {
          this._model.releaseItems();
        } else {
          if (isNftOffer) {
            this._model.makeNftOffer(price);
          } else {
            this._model.makeOffer(price, amount, recipientId);
          }
        }
      }
    });
    if (this._confirmWindow == null) {
      this._model.releaseItems();
    }
  }
  getOfferedToText(recipientName) {
    return `${this._localization?.getLocalization("shop.marketplace.offered_to.label", "Offered to:") ?? "Offered to:"} ${recipientName}`;
  }
  createWindow(layoutName) {
    let content = this._assetSource?.getAssetByName(layoutName)?.content;
    return content == null ? null : (this._windowManager?.buildFromXML(content) ?? null);
  }
  clickHandler(windowEvent, windowModel) {
    if (!(windowEvent == null || windowModel == null || this._model == null)) {
      if (windowEvent.type === WindowMouseEvent.CLICK)
        switch (windowModel.name) {
          case "buy_tokens_button":
            this._model.buyMarketplaceTokens();
            this.disposeView();
            break;
          case "cancel_buy_tokens_button":
          case "cancel_make_offer_button":
          case "cancel_no_credits_button":
          case "header_button_close":
            this._model.releaseItems();
            break;
          case "make_offer_button": {
            let priceInput = this._view?.findChildByName("price_input");
            if (priceInput != null) {
              let price = Number.parseInt(priceInput.text, 10);
              let amount = this._amountEnabled ? this.parseOfferAmount() : 1;
              let offerRecipient = this._view?.findChildByName("offer_recipient");
              if (offerRecipient instanceof DropMenuController && offerRecipient.selection < 0) return;
              let recipient =
                offerRecipient instanceof DropMenuController
                  ? (this._recipients[offerRecipient.selection] ?? null)
                  : null;
              this.showConfirmation(price, amount, recipient);
            }
            this.disposeView();
            break;
          }
          case "copy_suggested_price_button":
            if (this._suggestedPrice > 0) {
              let priceInput = this._view?.findChildByName("price_input");
              if (priceInput != null) {
                priceInput.text = String(this._suggestedPrice);
                globalThis.navigator?.clipboard?.writeText(priceInput.text).catch(() => {});
                this.checkPrice();
              }
            }
            break;
          case "get_credits_button":
            this._model.releaseItems();
            this.openCreditsPage();
            break;
        }
      if (
        windowEvent.type === WindowEvent.WINDOW_EVENT_CHANGE &&
        (windowModel.name === "price_input" || windowModel.name === "amount_input")
      ) {
        this.checkPrice();
      }
    }
  }
  openCreditsPage() {
    HabboWebTools.openWebPageAndMinimizeClient(this._inventoryComponent?.getProperty("web.shop.relativeUrl", "") ?? "");
  }
  calculateFinalPrice(price) {
    let tax = Math.ceil(
      Math.round(
        1e3 *
          (price * ((this._model?.sellingFeePercentage ?? 0) / 100 + (0.5 * price) / (this._model?.halfTaxLimit ?? 0))),
      ) / 1e3,
    );
    return price - tax;
  }
  checkPrice() {
    if (this._view == null || this._model == null) return;
    let priceInput = this._view.findChildByName("price_input");
    if (priceInput == null) return;
    let price = Number.parseInt(priceInput.text, 10);
    if (Number.isNaN(price)) {
      price = 0;
    }
    if (price > this._model.offerMaxPrice) {
      priceInput.text = String(this._model.offerMaxPrice);
      price = this._model.offerMaxPrice;
    }
    if (this._amountEnabled) {
      this.parseOfferAmount();
    }
    let finalPrice = this.calculateFinalPrice(price);
    let makeOfferButton = this._view.findChildByName("make_offer_button");
    let finalPriceText = this._view.findChildByName("final_price");
    if (makeOfferButton == null || finalPriceText == null) return;
    let invalidPriceKey = this._model.isNftOffer
      ? "shop.marketplace.invalid.price.emeralds"
      : "shop.marketplace.invalid.price";
    if (price < this._model.offerMinPrice) {
      this._localization?.registerParameter(invalidPriceKey, "minPrice", String(this._model.offerMinPrice));
      this._localization?.registerParameter(invalidPriceKey, "maxPrice", String(this._model.offerMaxPrice));
      finalPriceText.text = "${" + invalidPriceKey + "}";
      makeOfferButton.disable();
    } else {
      finalPriceText.text = `${this._localization?.getLocalization("sell.in.marketplace.revenue.label", "") ?? ""}: ${finalPrice}`;
      let offerRecipient = this._view.findChildByName("offer_recipient");
      if (offerRecipient instanceof DropMenuController && offerRecipient.selection < 0) {
        makeOfferButton.disable();
      } else {
        makeOfferButton.enable();
      }
    }
  }
  parseOfferAmount() {
    if (this._view == null) return 1;
    let amountInput = this._view.findChildByName("amount_input");
    if (amountInput == null) return 1;
    let amount = Number.parseInt(amountInput.text, 10);
    if (Number.isNaN(amount) || amount < 1) {
      amount = 1;
    } else {
      if (amount > this._offerPrice) {
        amount = this._offerPrice;
      }
    }
    amountInput.text = String(amount);
    return amount;
  }
  resetPriceStats() {
    this._suggestedPrice = 0;
    this.setStatVisibility("average_price", false);
    this.setStatVisibility("lowest_price", false);
    this.setStatVisibility("suggested_price", false);
  }
  updatePriceStatLine(windowName, localizationKey, price, days = -1) {
    let statLine = this._view?.findChildByName(windowName);
    if (!(statLine == null || this._localization == null)) {
      if (price <= 0) {
        statLine.visible = false;
        statLine.text = "";
        return;
      }
      if (days >= 0) {
        this._localization.registerParameter(localizationKey, "days", String(days));
      }
      this._localization.registerParameter(localizationKey, "price", String(price));
      statLine.text = this._localization.getLocalization(localizationKey, localizationKey);
      statLine.visible = true;
    }
  }
  setStatVisibility(windowName, visible) {
    let statLine = this._view?.findChildByName(windowName);
    if (statLine != null) {
      statLine.visible = visible;
    }
  }
};
