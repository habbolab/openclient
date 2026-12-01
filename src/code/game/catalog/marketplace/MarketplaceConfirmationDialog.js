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
  constructor(e, t, r) {
    this._marketplace = e;
    this._catalog = t;
    this._roomEngine = r;
  }
  dispose() {
    this._marketplace = null;
    this._catalog = null;
    this._roomEngine = null;
    this.hide();
  }
  showConfirmation(e, t, r) {
    if (
      t == null ||
      this._marketplace == null ||
      this._catalog == null ||
      this._catalog.localization == null ||
      (this.hide(),
      (this._offer = t),
      (this._confirmCallback = r ?? null),
      (this._window = this.createWindow("marketplace_purchase_confirmation")),
      this._window == null)
    )
      return;
    this._window.procedure = this.eventHandler;
    this._window.center();
    let a = this._window.findChildByName("header_text");
    if (a != null) {
      if (e === this._marketplace.CONFIRMATION_TYPE_BUY) {
        a.text = "${catalog.marketplace.confirm_header}";
      }
      if (e === this._marketplace.CONFIRMATION_TYPE_PRICE_CHANGED) {
        a.text = "${catalog.marketplace.confirm_higher_header}";
      }
    }
    let s = this._window.findChildByName("item_name");
    if (s != null) {
      s.text = "${" + this._marketplace.getNameLocalizationKey(t) + "}";
    }
    let o = this._window.findChildByName("item_price");
    if (o != null) {
      let l = this._offer.isNft ? "catalog.marketplace.confirm_price.emeralds" : "catalog.marketplace.confirm_price";
      let b = this._offer.isNft ? "Price: %price% Emeralds" : "Price: %price% Credits";
      o.text = localizeWithParameter(this._catalog.localization, l, b, "price", String(this._offer.price));
    }
    let d = this._window.findChildByName("item_average_price");
    if (d != null) {
      let l = this._catalog.localization.getLocalizationRaw(
        this._offer.isNft
          ? "catalog.marketplace.offer_details.average_price.emeralds"
          : "catalog.marketplace.offer_details.average_price",
      );
      if (l != null) {
        let b = l.raw ?? "";
        b = b.replace("%days%", String(this._marketplace.averagePricePeriod));
        b = b.replace("%average%", this._offer.averagePrice === 0 ? " - " : String(this._offer.averagePrice));
        d.text = b;
      } else d.visible = false;
    }
    let c = this._window.findChildByName("offer_count");
    if (c != null) {
      let l = this._catalog.localization.getLocalizationRaw("catalog.marketplace.offer_details.offer_count");
      if (l != null) {
        let b = l.raw ?? "";
        b = b.replace("%count%", String(this._offer.offerCount));
        c.text = b;
      } else c.visible = false;
    }
    if (t.isUniqueLimitedItem) {
      let l = this._window.findChildByName("unique_item_background_bitmap");
      let b = this._window.findChildByName("unique_item_overlay_widget");
      let _ = b?.widget;
      if (l != null) {
        l.visible = true;
      }
      if (b != null) {
        b.visible = true;
      }
      if (_ != null && t.stuffData != null) {
        _.serialNumber = t.stuffData.uniqueSerialNumber;
        _.animated = true;
      }
    }
    if ((t.stuffData?.rarityLevel ?? -1) >= 0) {
      let l = this._window.findChildByName("rarity_item_overlay_widget");
      let b = l?.widget;
      if (l != null) {
        l.visible = true;
      }
      if (b != null && t.stuffData != null) {
        b.rarityLevel = t.stuffData.rarityLevel;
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
  imageReady(e, t) {
    if (this._offer == null || this._furnitureRecolorPreviewViewImageRequestId !== e) {
      t.dispose();
      return;
    }
    this._furnitureRecolorPreviewViewImageRequestId = null;
    if (this._offer.image == null) {
      this._offer.image = t;
    } else {
      t.dispose();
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
    let e = this._window.findChildByName("item_image");
    if (e != null) {
      e.bitmap?.dispose();
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
      e.bitmap.draw(
        this._offer.image,
        new FlashMatrix(1, 0, 0, 1, (e.width - this._offer.image.width) / 2, (e.height - this._offer.image.height) / 2),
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
    let r = this._catalog.assets.getAssetByName(e)?.content ?? null;
    return r != null ? (this._catalog.windowManager?.buildFromXML(r) ?? null) : null;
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
    let t = this._window?.findChildByName("buy_button");
    if (t != null) {
      if (e) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
};
