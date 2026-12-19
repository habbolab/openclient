var MarketplaceView = class MarketplaceView {
  constructor(e, t, r, a, s, o) {
    this._model = e;
    this._windowManager = t;
    this._assetSource = r;
    this._roomEngine = a;
    this._localization = s;
    this._inventoryComponent = o;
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
      this._r96d92c9a324430();
      this._disposed = true;
    }
  }
  showBuyTokens() {
    this._confirmWindow?.bringToFront();
  }
  _r96d92c9a324430() {
    let e = this._confirmWindow;
    this._confirmWindow = null;
    e?.dispose();
    this.disposeView();
  }
  _r89fe87adf7598a(e, t) {
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "price", String(e));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "count", String(t));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.info", "free", String(t - 1));
    this._localization?.registerParameter("inventory.marketplace.buy_tokens.buy", "price", String(e));
    this._view = this.createWindow("buy_marketplace_tokens_xml");
    if (this._view != null) {
      this._view.procedure = (r, a) => this.clickHandler(r, a);
      this._view.center();
    }
  }
  showMakeOffer(e, t) {
    this.showOffer(e, t, "make_marketplace_offer_xml", true);
  }
  showMakeNftOffer(e) {
    this.showOffer(e, 1, "make_nft_marketplace_offer_xml", false);
  }
  showOffer(e, t, r, a) {
    if (
      e == null ||
      this._localization == null ||
      this._roomEngine == null ||
      this._model == null ||
      ((this._amountEnabled = a),
      (this._offerPrice = Math.max(1, Math.trunc(t))),
      (this._recipients = []),
      this._amountEnabled &&
        this._localization.registerParameter("sellinmarketplace.amount", "max_amount", String(this._offerPrice)),
      (this._view = this.createWindow(r)),
      this._view == null)
    )
      return;
    this.showNoCredits();
    let s = this._view.findChildByName("price_input");
    if (s != null) {
      s.restrict = "0-9";
    }
    let o = this._view.findChildByName("amount_input");
    if (this._amountEnabled && o != null) {
      o.restrict = "0-9";
      o.text = "1";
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
    let d = 4293848814;
    let c = null;
    if (e.isWallItem) {
      c = this._roomEngine.getWallItemImage(e.type, new Vector3d(90, 0, 0), 64, this, d, e.stuffData.getLegacyString());
    } else {
      c = this._roomEngine.getFurnitureImage(e.type, new Vector3d(90, 0, 0), 64, this, d, String(e.extra));
    }
    if (c == null) return;
    this._marketplaceViewPendingImageId = c.id;
    this.setFurniImage(c.data);
    let f = e.isWallItem ? `wallItem.name.${e.type}` : `roomItem.name.${e.type}`;
    let l = e.isWallItem ? `wallItem.desc.${e.type}` : `roomItem.desc.${e.type}`;
    if (e.category === FurniCategory.POSTER) {
      f = `poster_${e.stuffData.getLegacyString()}_name`;
      l = `poster_${e.stuffData.getLegacyString()}_desc`;
    }
    this._furniName = this._localization.getLocalization(f, f);
    this.setText("furni_name", `\${${f}}`);
    this.setText("furni_desc", `\${${l}}`);
    this._view.procedure = (b, _) => this.clickHandler(b, _);
    this._view.center();
    this.resetPriceStats();
    if (e.stuffData.uniqueSerialNumber > 0) {
      let b = this._view.findChildByName("unique_item_overlay_widget");
      if (b?.widget != null) {
        b.visible = true;
        let _ = b.widget;
        _.serialNumber = e.stuffData.uniqueSerialNumber;
        _.seriesSize = e.stuffData.uniqueSeriesSize;
      }
    }
    if (e.stuffData.rarityLevel >= 0) {
      let b = this._view.findChildByName("rarity_item_overlay_widget");
      if (b?.widget != null) {
        b.visible = true;
        let _ = b.widget;
        _.rarityLevel = e.stuffData.rarityLevel;
      }
    }
  }
  showNoCredits() {
    let e = this._view?.findChildByName("offer_recipient");
    let t = this._view?.findChildByName("recipient_search");
    if (!(e instanceof DropMenuController) || !t || !this._localization) return;
    let r = [...(this._inventoryComponent?.friendList?._r4ea764caae4b99() ?? [])].sort((c, f) =>
      c.name.localeCompare(f.name),
    );
    let a = this._localization.getLocalization("shop.marketplace.public.offer", "Public offer");
    let s = this._localization.getLocalization("sellinmarketplace.select_friend", "Select a friend");
    let o = this._localization.getLocalization("friendlist.search.nofriendsfound", "No friends found");
    let d = __name((c) => {
      let f = this._recipients[e.selection];
      let l = t.text.trim().toLowerCase();
      let b = r.filter((p) => p.name.toLowerCase().includes(l));
      let _ = b.find((p) => p.name.toLowerCase() === l);
      let u = (_ ? [_, ...b.filter((p) => p.id !== _.id)] : b).slice(0, MarketplaceView.MAX_RECIPIENT_OPTIONS);
      this._recipients = l ? u : [null, ...u];
      e.caption = this._recipients.length ? s : o;
      e.populate(this._recipients.map((p) => p?.name ?? a));
      e.selection = c ? 0 : this._recipients.findIndex((p) => p === f);
    }, "updateRecipientOptions");
    e.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => {
      let c = this._recipients[e.selection];
      let f = e.caption;
      if (c === null) {
        f = "${inventory.marketplace.make_offer.expiration_info_days}";
      }
      if (c) {
        f = this.getOfferedToText(c.name);
      }
      this.setText("expiration_info", f);
      this.checkPrice();
    });
    d(true);
    t.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => d(false));
  }
  showNotEnoughCredits(e) {
    this._localization?.registerParameter("inventory.marketplace.no_credits.info", "price", String(e));
    this._view = this.createWindow("marketplace_no_credits_xml");
    if (this._view != null) {
      this._view.procedure = (t, r) => this.clickHandler(t, r);
      this._view.center();
    }
  }
  showResult(e) {
    let t = e === 1 ? "${inventory.marketplace.result.title.success}" : "${inventory.marketplace.result.title.failure}";
    let r = e === 5 ? "${shop.marketplace.item.not.tradeable}" : `\${inventory.marketplace.result.${e}}`;
    this.showAlert(t, r);
  }
  showAlert(e, t) {
    this._windowManager?.alert(e, t, 0, (r) => r?.dispose());
  }
  updateItemStats(e, t) {
    if (this._view == null || this._localization == null || e == null) return;
    this._suggestedPrice = e.suggestedPrice;
    this.updatePriceStatLine("average_price", "inventory.marketplace.make_offer.average_price", e.averagePrice, t);
    this.updatePriceStatLine("lowest_price", "inventory.marketplace.make_offer.lowest_price", e.lowestCurrentPrice);
    this.updatePriceStatLine("suggested_price", "inventory.marketplace.make_offer.suggested_price", e.suggestedPrice);
    let r = this._view.findChildByName("copy_suggested_price_button");
    if (r != null) {
      r.visible = e.suggestedPrice > 0;
    }
  }
  imageReady(e, t) {
    if (this._marketplaceViewPendingImageId === e) {
      this.setFurniImage(t);
    }
  }
  imageFailed(e) {}
  disposeView() {
    if (this._view != null) {
      this._view.dispose();
      this._view = null;
    }
  }
  setFurniImage(e) {
    if (e == null || this._view == null) return;
    let t = this._view.findChildByName("furni_image");
    if (t == null) return;
    let r = new BitmapData(t.width, t.height, true, 0);
    let a = (r.width - e.width) * 0.5;
    let s = (r.height - e.height) * 0.5;
    r.draw(e, new FlashMatrix(1, 0, 0, 1, a, s));
    t.bitmap = r;
  }
  setText(e, t) {
    let r = this._view?.findChildByName(e);
    if (r != null) {
      r.text = t;
    }
  }
  showConfirmation(e, t, r) {
    if (this._localization == null || this._windowManager == null || this._model == null || this._confirmWindow != null)
      return;
    let a = this._model.isNftOffer;
    let s = this.calculateFinalPrice(e);
    let o = "inventory.marketplace.confirm_offer.info";
    let d = s;
    let c;
    let f = this._localization.getLocalization(
      a ? "inventory.marketplace.currency.emeralds" : "catalog.marketplace.offer.credits",
    );
    if (this._amountEnabled && t > 1) {
      o = "inventory.marketplace.confirm_offer.info.multiple";
      d = e;
    }
    if (a) {
      o = "inventory.marketplace.confirm_offer.info.emeralds";
    }
    if (t > 1) {
      c = this._localization.getLocalizationWithParams(
        o,
        o,
        "amount",
        String(t),
        "furniname",
        this._furniName,
        "price",
        String(d),
        "total",
        String(s * t),
        "currency",
        f,
      );
    } else {
      c = this._localization.getLocalizationWithParams(
        o,
        o,
        "furniname",
        this._furniName,
        "price",
        String(d),
        "currency",
        f,
      );
    }
    if (r != null) {
      c +=
        `

` + this.getOfferedToText(r.name);
    }
    let l = this._localization.getLocalization(
      "inventory.marketplace.confirm_offer.title",
      "inventory.marketplace.confirm_offer.title",
    );
    let b = r?.id ?? null;
    this._confirmWindow = this._windowManager.confirm(l, c, 0, (_, u) => {
      if (!(_ == null || _ !== this._confirmWindow || this._model == null)) {
        this._confirmWindow = null;
        _.dispose();
        if (u?.type !== WindowEvent.WINDOW_EVENT_OK) {
          this._model.releaseItems();
        } else {
          if (a) {
            this._model.makeNftOffer(e);
          } else {
            this._model.makeOffer(e, t, b);
          }
        }
      }
    });
    if (this._confirmWindow == null) {
      this._model.releaseItems();
    }
  }
  getOfferedToText(e) {
    return `${this._localization?.getLocalization("shop.marketplace.offered_to.label", "Offered to:") ?? "Offered to:"} ${e}`;
  }
  createWindow(e) {
    let r = this._assetSource?.getAssetByName(e)?.content;
    return r == null ? null : (this._windowManager?.buildFromXML(r) ?? null);
  }
  clickHandler(e, t) {
    if (!(e == null || t == null || this._model == null)) {
      if (e.type === WindowMouseEvent.CLICK)
        switch (t.name) {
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
            let r = this._view?.findChildByName("price_input");
            if (r != null) {
              let a = Number.parseInt(r.text, 10);
              let s = this._amountEnabled ? this.parseOfferAmount() : 1;
              let o = this._view?.findChildByName("offer_recipient");
              if (o instanceof DropMenuController && o.selection < 0) return;
              let d = o instanceof DropMenuController ? (this._recipients[o.selection] ?? null) : null;
              this.showConfirmation(a, s, d);
            }
            this.disposeView();
            break;
          }
          case "copy_suggested_price_button":
            if (this._suggestedPrice > 0) {
              let r = this._view?.findChildByName("price_input");
              if (r != null) {
                r.text = String(this._suggestedPrice);
                globalThis.navigator?.clipboard?.writeText(r.text).catch(() => {});
                this.checkPrice();
              }
            }
            break;
          case "get_credits_button":
            this._model.releaseItems();
            this.openCreditsPage();
            break;
        }
      if (e.type === WindowEvent.WINDOW_EVENT_CHANGE && (t.name === "price_input" || t.name === "amount_input")) {
        this.checkPrice();
      }
    }
  }
  openCreditsPage() {
    HabboWebTools.openWebPageAndMinimizeClient(this._inventoryComponent?.getProperty("web.shop.relativeUrl", "") ?? "");
  }
  calculateFinalPrice(e) {
    let t = Math.ceil(
      Math.round(
        1e3 * (e * ((this._model?.sellingFeePercentage ?? 0) / 100 + (0.5 * e) / (this._model?.halfTaxLimit ?? 0))),
      ) / 1e3,
    );
    return e - t;
  }
  checkPrice() {
    if (this._view == null || this._model == null) return;
    let e = this._view.findChildByName("price_input");
    if (e == null) return;
    let t = Number.parseInt(e.text, 10);
    if (Number.isNaN(t)) {
      t = 0;
    }
    if (t > this._model.offerMaxPrice) {
      e.text = String(this._model.offerMaxPrice);
      t = this._model.offerMaxPrice;
    }
    if (this._amountEnabled) {
      this.parseOfferAmount();
    }
    let r = this.calculateFinalPrice(t);
    let a = this._view.findChildByName("make_offer_button");
    let s = this._view.findChildByName("final_price");
    if (a == null || s == null) return;
    let o = this._model.isNftOffer ? "shop.marketplace.invalid.price.emeralds" : "shop.marketplace.invalid.price";
    if (t < this._model.offerMinPrice) {
      this._localization?.registerParameter(o, "minPrice", String(this._model.offerMinPrice));
      this._localization?.registerParameter(o, "maxPrice", String(this._model.offerMaxPrice));
      s.text = "${" + o + "}";
      a.disable();
    } else {
      s.text = `${this._localization?.getLocalization("sell.in.marketplace.revenue.label", "") ?? ""}: ${r}`;
      let d = this._view.findChildByName("offer_recipient");
      if (d instanceof DropMenuController && d.selection < 0) {
        a.disable();
      } else {
        a.enable();
      }
    }
  }
  parseOfferAmount() {
    if (this._view == null) return 1;
    let e = this._view.findChildByName("amount_input");
    if (e == null) return 1;
    let t = Number.parseInt(e.text, 10);
    if (Number.isNaN(t) || t < 1) {
      t = 1;
    } else {
      if (t > this._offerPrice) {
        t = this._offerPrice;
      }
    }
    e.text = String(t);
    return t;
  }
  resetPriceStats() {
    this._suggestedPrice = 0;
    this.setStatVisibility("average_price", false);
    this.setStatVisibility("lowest_price", false);
    this.setStatVisibility("suggested_price", false);
  }
  updatePriceStatLine(e, t, r, a = -1) {
    let s = this._view?.findChildByName(e);
    if (!(s == null || this._localization == null)) {
      if (r <= 0) {
        s.visible = false;
        s.text = "";
        return;
      }
      if (a >= 0) {
        this._localization.registerParameter(t, "days", String(a));
      }
      this._localization.registerParameter(t, "price", String(r));
      s.text = this._localization.getLocalization(t, t);
      s.visible = true;
    }
  }
  setStatVisibility(e, t) {
    let r = this._view?.findChildByName(e);
    if (r != null) {
      r.visible = t;
    }
  }
};
