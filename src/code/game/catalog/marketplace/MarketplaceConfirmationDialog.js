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
  showConfirmation(e, offer, r) {
    if (
      offer == null ||
      this._marketplace == null ||
      this._catalog == null ||
      this._catalog.localization == null ||
      (this.hide(),
      (this._offer = offer),
      (this._confirmCallback = r ?? null),
      (this._window = this.createWindow("marketplace_purchase_confirmation")),
      this._window == null)
    )
      return;
    this._window.procedure = this.eventHandler;
    this._window.center();
    let childByName = this._window.findChildByName("header_text");
    if (childByName != null) {
      if (e === this._marketplace.CONFIRMATION_TYPE_BUY) {
        childByName.text = "${catalog.marketplace.confirm_header}";
      }
      if (e === this._marketplace.CONFIRMATION_TYPE_PRICE_CHANGED) {
        childByName.text = "${catalog.marketplace.confirm_higher_header}";
      }
    }
    let childByName2 = this._window.findChildByName("item_name");
    if (childByName2 != null) {
      childByName2.text = "${" + this._marketplace.getNameLocalizationKey(offer) + "}";
    }
    let childByName3 = this._window.findChildByName("item_price");
    if (childByName3 != null) {
      let l = this._offer.isNft ? "catalog.marketplace.confirm_price.emeralds" : "catalog.marketplace.confirm_price";
      let b = this._offer.isNft ? "Price: %price% Emeralds" : "Price: %price% Credits";
      childByName3.text = localizeWithParameter(this._catalog.localization, l, b, "price", String(this._offer.price));
    }
    let d = this._window.findChildByName("item_average_price");
    if (d != null) {
      let localizationRaw = this._catalog.localization.getLocalizationRaw(
        this._offer.isNft
          ? "catalog.marketplace.offer_details.average_price.emeralds"
          : "catalog.marketplace.offer_details.average_price",
      );
      if (localizationRaw != null) {
        let b = localizationRaw.raw ?? "";
        b = b.replace("%days%", String(this._marketplace.averagePricePeriod));
        b = b.replace("%average%", this._offer.averagePrice === 0 ? " - " : String(this._offer.averagePrice));
        d.text = b;
      } else d.visible = false;
    }
    let c = this._window.findChildByName("offer_count");
    if (c != null) {
      let localizationRaw = this._catalog.localization.getLocalizationRaw(
        "catalog.marketplace.offer_details.offer_count",
      );
      if (localizationRaw != null) {
        let b = localizationRaw.raw ?? "";
        b = b.replace("%count%", String(this._offer.offerCount));
        c.text = b;
      } else c.visible = false;
    }
    if (offer.isUniqueLimitedItem) {
      let childByName = this._window.findChildByName("unique_item_background_bitmap");
      let childByName2 = this._window.findChildByName("unique_item_overlay_widget");
      let widget = childByName2?.widget;
      if (childByName != null) {
        childByName.visible = true;
      }
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      if (widget != null && offer.stuffData != null) {
        widget.serialNumber = offer.stuffData.uniqueSerialNumber;
        widget.animated = true;
      }
    }
    if ((offer.stuffData?.rarityLevel ?? -1) >= 0) {
      let childByName = this._window.findChildByName("rarity_item_overlay_widget");
      let widget = childByName?.widget;
      if (childByName != null) {
        childByName.visible = true;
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
    let f = this._window.findChildByName("disclaimer");
    if (f != null) {
      this._window.height -= f.height;
      f.dispose();
    }
    this.setDisclaimerAccepted(true);
  }
  imageReady(e, bitmapData) {
    if (this._offer == null || this._furnitureRecolorPreviewViewImageRequestId !== e) {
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
  imageFailed(e) {}
  setImage() {
    if (this._offer == null || this._window == null) return;
    if (this._offer.image == null && this._roomEngine != null) {
      let t = null;
      let r = this._offer.isNft ? this._offer.nftFurniType : this._offer.furniType;
      if (r === MarketPlaceOfferData.TYPE_FLOOR) {
        t = this._roomEngine.getFurnitureIcon(this._offer.furniId, this);
      } else {
        if (r === MarketPlaceOfferData.TYPE_WALL) {
          t = this._roomEngine.getWallItemIcon(this._offer.furniId, this);
        }
      }
      if (t?.data != null) {
        this._offer.image = t.data;
      } else {
        if (t != null && t.id > 0) {
          this._furnitureRecolorPreviewViewImageRequestId = t.id;
        }
      }
    }
    if (this._offer.image == null) return;
    let childByName = this._window.findChildByName("item_image");
    if (childByName != null) {
      childByName.bitmap?.dispose();
      childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
      childByName.bitmap.draw(
        this._offer.image,
        new FlashMatrix(
          1,
          0,
          0,
          1,
          (childByName.width - this._offer.image.width) / 2,
          (childByName.height - this._offer.image.height) / 2,
        ),
      );
    }
  }
  eventHandler = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK && e.type !== WindowMouseEvent.DOUBLE_CLICK))
      switch (t.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(t.isSelected);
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
  createWindow(e) {
    if (this._catalog == null) return null;
    let content = this._catalog.assets.getAssetByName(e)?.content ?? null;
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
};
