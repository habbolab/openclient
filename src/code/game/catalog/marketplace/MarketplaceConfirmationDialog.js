var MarketplaceConfirmationDialog = class {
  static {
    __name(this, "MarketplaceConfirmationDialog");
  }
  _marketplace;
  _catalog;
  _roomEngine;
  _window = null;
  _offer = null;
  _confirmCallback = null;
  _furnitureRecolorPreviewViewImageRequestId = null;
  constructor(marketplace, catalog, roomEngine) {
    this._marketplace = marketplace;
    this._catalog = catalog;
    this._roomEngine = roomEngine;
  }
  dispose() {
    this._marketplace = null;
    this._catalog = null;
    this._roomEngine = null;
    this.hide();
  }
  showConfirmation(type, offer, confirmCallback) {
    if (
      offer == null ||
      this._marketplace == null ||
      this._catalog == null ||
      this._catalog.localization == null ||
      (this.hide(),
      (this._offer = offer),
      (this._confirmCallback = confirmCallback ?? null),
      (this._window = this.createWindow("marketplace_purchase_confirmation")),
      this._window == null)
    )
      return;
    this._window.procedure = this.eventHandler;
    this._window.center();
    let headerText = this._window.findChildByName("header_text");
    if (headerText != null) {
      if (type === this._marketplace.CONFIRMATION_TYPE_BUY) {
        headerText.text = "${catalog.marketplace.confirm_header}";
      }
      if (type === this._marketplace.CONFIRMATION_TYPE_PRICE_CHANGED) {
        headerText.text = "${catalog.marketplace.confirm_higher_header}";
      }
    }
    let itemName = this._window.findChildByName("item_name");
    if (itemName != null) {
      itemName.text = "${" + this._marketplace.getNameLocalizationKey(offer) + "}";
    }
    let itemPrice = this._window.findChildByName("item_price");
    if (itemPrice != null) {
      let priceKey = this._offer.isNft
        ? "catalog.marketplace.confirm_price.emeralds"
        : "catalog.marketplace.confirm_price";
      let fallbackText = this._offer.isNft ? "Price: %price% Emeralds" : "Price: %price% Credits";
      itemPrice.text = localizeWithParameter(
        this._catalog.localization,
        priceKey,
        fallbackText,
        "price",
        String(this._offer.price),
      );
    }
    let averagePriceField = this._window.findChildByName("item_average_price");
    if (averagePriceField != null) {
      let localizationRaw = this._catalog.localization.getLocalizationRaw(
        this._offer.isNft
          ? "catalog.marketplace.offer_details.average_price.emeralds"
          : "catalog.marketplace.offer_details.average_price",
      );
      if (localizationRaw != null) {
        let text = localizationRaw.raw ?? "";
        text = text.replace("%days%", String(this._marketplace.averagePricePeriod));
        text = text.replace("%average%", this._offer.averagePrice === 0 ? " - " : String(this._offer.averagePrice));
        averagePriceField.text = text;
      } else averagePriceField.visible = false;
    }
    let offerCountField = this._window.findChildByName("offer_count");
    if (offerCountField != null) {
      let localizationRaw = this._catalog.localization.getLocalizationRaw(
        "catalog.marketplace.offer_details.offer_count",
      );
      if (localizationRaw != null) {
        let text = localizationRaw.raw ?? "";
        text = text.replace("%count%", String(this._offer.offerCount));
        offerCountField.text = text;
      } else offerCountField.visible = false;
    }
    if (offer.isUniqueLimitedItem) {
      let uniqueItemBackgroundBitmap = this._window.findChildByName("unique_item_background_bitmap");
      let uniqueItemOverlayWidget = this._window.findChildByName("unique_item_overlay_widget");
      let widget = uniqueItemOverlayWidget?.widget;
      if (uniqueItemBackgroundBitmap != null) {
        uniqueItemBackgroundBitmap.visible = true;
      }
      if (uniqueItemOverlayWidget != null) {
        uniqueItemOverlayWidget.visible = true;
      }
      if (widget != null && offer.stuffData != null) {
        widget.serialNumber = offer.stuffData.uniqueSerialNumber;
        widget.animated = true;
      }
    }
    if ((offer.stuffData?.rarityLevel ?? -1) >= 0) {
      let rarityItemOverlayWidget = this._window.findChildByName("rarity_item_overlay_widget");
      let widget = rarityItemOverlayWidget?.widget;
      if (rarityItemOverlayWidget != null) {
        rarityItemOverlayWidget.visible = true;
      }
      if (widget != null && offer.stuffData != null) {
        widget.rarityLevel = offer.stuffData.rarityLevel;
      }
    }
    this.setImage();
    if (this._catalog.getBoolean("disclaimer.credit_spending.enabled")) {
      this.setDisclaimerAccepted(false);
      return;
    }
    let disclaimer = this._window.findChildByName("disclaimer");
    if (disclaimer != null) {
      this._window.height -= disclaimer.height;
      disclaimer.dispose();
    }
    this.setDisclaimerAccepted(true);
  }
  imageReady(requestId, bitmapData) {
    if (this._offer == null || this._furnitureRecolorPreviewViewImageRequestId !== requestId) {
      bitmapData.dispose();
      return;
    }
    this._furnitureRecolorPreviewViewImageRequestId = null;
    if (this._offer.image == null) {
      this._offer.image = bitmapData;
    } else {
      bitmapData.dispose();
    }
    this.setImage();
  }
  imageFailed(requestId) {}
  setImage() {
    if (this._offer == null || this._window == null) return;
    if (this._offer.image == null && this._roomEngine != null) {
      let icon = null;
      let furniType = this._offer.isNft ? this._offer.nftFurniType : this._offer.furniType;
      if (furniType === MarketPlaceOfferData.TYPE_FLOOR) {
        icon = this._roomEngine.getFurnitureIcon(this._offer.furniId, this);
      } else {
        if (furniType === MarketPlaceOfferData.TYPE_WALL) {
          icon = this._roomEngine.getWallItemIcon(this._offer.furniId, this);
        }
      }
      if (icon?.data != null) {
        this._offer.image = icon.data;
      } else {
        if (icon != null && icon.id > 0) {
          this._furnitureRecolorPreviewViewImageRequestId = icon.id;
        }
      }
    }
    if (this._offer.image == null) return;
    let itemImage = this._window.findChildByName("item_image");
    if (itemImage != null) {
      itemImage.bitmap?.dispose();
      itemImage.bitmap = new BitmapData(itemImage.width, itemImage.height, true, 0);
      itemImage.bitmap.draw(
        this._offer.image,
        new FlashMatrix(
          1,
          0,
          0,
          1,
          (itemImage.width - this._offer.image.width) / 2,
          (itemImage.height - this._offer.image.height) / 2,
        ),
      );
    }
  }
  eventHandler = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK && event.type !== WindowMouseEvent.DOUBLE_CLICK))
      switch (target.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(target.isSelected);
          break;
        case "buy_button":
          if (this._offer == null || this._catalog == null) return;
          if (this._confirmCallback != null) {
            this._confirmCallback();
          } else {
            if (this._offer.isNft) {
              if (this._offer.productCode != null) {
                this._catalog.buyNftMarketplaceOffer(this._offer.productCode, this._offer.price);
              }
            } else {
              this._catalog.buyMarketPlaceOffer(this._offer.offerId);
            }
          }
          this.hide();
          break;
        case "header_button_close":
        case "cancel_button":
          this.hide();
          break;
      }
  }, "eventHandler");
  createWindow(assetName) {
    if (this._catalog == null) return null;
    let content = this._catalog.assets.getAssetByName(assetName)?.content ?? null;
    return content != null ? (this._catalog.windowManager?.buildFromXML(content) ?? null) : null;
  }
  hide() {
    this._furnitureRecolorPreviewViewImageRequestId = null;
    if (this._confirmCallback != null && this._offer != null) {
      this._offer.image?.dispose();
      this._offer.image = null;
    }
    this._offer = null;
    this._confirmCallback = null;
    this._window?.dispose();
    this._window = null;
  }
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
};
