var PrivateMarketplaceOffersView = class PrivateMarketplaceOffersView {
  constructor(catalog, marketplace) {
    this._catalog = catalog;
    this._marketplace = marketplace;
  }
  static {
    __name(this, "PrivateMarketplaceOffersView");
  }
  static OPEN = 1;
  static SOLD = 2;
  static REQUEST_TIMEOUT_MS = 15e3;
  _panel = null;
  _rowTemplate = null;
  _direction = "received";
  _offers = null;
  _purchasePending = new Map();
  _query = "";
  _loadTimeout;
  _listLoadFailed = false;
  open(e, t, r) {
    if (this._panel?.parent !== e) {
      this.close();
      let assetByName = this._catalog.assets.getAssetByName("private_marketplace_offers");
      let s = assetByName instanceof XmlAsset ? assetByName.content : null;
      let o = s == null ? null : this._catalog.windowManager?.buildFromXML(s);
      if (!(o instanceof ContainerController)) {
        o?.dispose();
        return false;
      }
      this._panel = o;
      e.addChild(o);
      o.width = e.width;
      o.height = e.height;
      this._rowTemplate = buildMarketplaceOfferRow(this._catalog, r);
      if (this._rowTemplate == null) {
        this.close();
        return false;
      }
      let childByName = o.findChildByName("refresh");
      if (childByName != null) {
        childByName.caption = this.text("generic.refresh", "Refresh");
        childByName.addEventListener(WindowMouseEvent.CLICK, () => this.request(this._direction));
      }
      let childByName2 = o.findChildByName("recall_all_button");
      if (childByName2 != null) {
        childByName2.caption = this.text("shop.marketplace.recall.all.button", "Recall all");
        childByName2.addEventListener(WindowMouseEvent.CLICK, () => this.recallOffer("all", childByName2));
      }
      this.setupSearch(o);
      let childByName3 = o.findChildByName("price_sort");
      if (childByName3 instanceof DropMenuController) {
        childByName3.populate([
          this.text("shop.marketplace.sort.label", "Sort by:"),
          this.text("shop.marketplace.highest.price", "Most expensive"),
          this.text("shop.marketplace.lowest.price", "Least expensive"),
        ]);
        childByName3.selection = 0;
        childByName3.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => this.render());
      }
    }
    this.request(t);
    return true;
  }
  dispose() {
    this.close();
    for (let { timeout: e } of this._purchasePending.values()) clearTimeout(e);
    this._purchasePending.clear();
  }
  setOffers(e, offers) {
    if (this._panel != null && this._direction === e) {
      clearTimeout(this._loadTimeout);
      this._listLoadFailed = false;
      this._offers = offers;
      this.render();
    }
  }
  onBuyResult(e, t) {
    this.clearPending(t);
    if (e === 4) {
      this._catalog.showNotEnoughCreditsAlert();
    } else {
      if (e !== 1) {
        this.alert(
          "catalog.alert.purchaseerror.description",
          "There was a problem processing your purchase. Please retry.",
        );
      }
    }
    if (this._panel != null && this._direction === "received") {
      this.request("received");
    }
  }
  onCancelResult(e, t) {
    this.clearPending("all");
    for (let r of t) this.clearPending(r);
    if (!e) {
      this.alert("catalog.marketplace.cancel_failed", "This private offer could not be cancelled.");
    }
    if (this._panel != null && this._direction === "sent") {
      this.request("sent");
    }
  }
  close(e) {
    if (!(e != null && this._panel?.parent !== e)) {
      clearTimeout(this._loadTimeout);
      this._rowTemplate?.dispose();
      this._rowTemplate = null;
      this._panel?.dispose();
      this._panel = null;
      this._offers = null;
      this._query = "";
    }
  }
  setupSearch(e) {
    let childByName = e.findChildByName("search_input");
    let childByName2 = e.findChildByName("search_button");
    let childByName3 = e.findChildByName("clear_search");
    if (!(childByName instanceof TextFieldController) || childByName2 == null || childByName3 == null) return;
    let s = __name(() => {
      this._query = childByName.text.trim().toLowerCase();
      childByName3.visible = childByName.text.length > 0;
      this.render();
    }, "apply");
    childByName2.caption = this.text("generic.search", "Search");
    childByName2.addEventListener(WindowMouseEvent.CLICK, s);
    childByName.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, (o) => {
      if (o instanceof WindowKeyboardEvent && o.keyCode === Keyboard.ENTER) {
        s();
      }
    });
    childByName.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
      childByName3.visible = childByName.text.length > 0;
      if (!childByName3.visible && this._query !== "") {
        s();
      }
    });
    childByName3.addEventListener(WindowMouseEvent.CLICK, () => {
      childByName.text = "";
      s();
    });
  }
  request(direction) {
    clearTimeout(this._loadTimeout);
    this._direction = direction;
    this._offers = null;
    let t =
      this._catalog.connection?.send(
        direction === "received"
          ? new GetReceivedPrivateMarketplaceOffersMessageComposer()
          : new GetSentPrivateMarketplaceOffersMessageComposer(),
      ) === true;
    this._listLoadFailed = !t;
    if (t) {
      this._loadTimeout = setTimeout(() => {
        this._listLoadFailed = true;
        this.render();
      }, PrivateMarketplaceOffersView.REQUEST_TIMEOUT_MS);
    }
    this.render();
  }
  render() {
    let list = this.list;
    let rowTemplate = this._rowTemplate;
    if (list == null || rowTemplate == null || this._panel == null) return;
    list.destroyListItems();
    let r = this._direction === "sent";
    let childByName = this._panel.findChildByName("price_sort");
    let s = this._offers ?? [];
    if (!r && childByName instanceof DropMenuController && childByName.selection > 0) {
      let d = childByName.selection === 2;
      s = [...s].sort((c, f) => (d ? c.price - f.price : f.price - c.price));
    }
    for (let d of s) {
      let marketPlaceOfferData = new MarketPlaceOfferData(
        d.offerId,
        d.furniId,
        d.furniType,
        d.extraData,
        d.stuffData,
        d.price,
        d.status,
        d.averagePrice,
        1,
        d.isUsable,
        d.isUsed,
      );
      let localization = this._catalog.localization;
      let l =
        this.text(this._marketplace.getNameLocalizationKey(marketPlaceOfferData), "") ||
        localizeWithParameter(
          localization,
          "catalog.marketplace.private.unknown_furni",
          "Furniture #%id%",
          "id",
          String(d.furniId),
        );
      let b = r ? d.targetAvatarId : d.ownerAvatarId;
      let name =
        this._catalog.friendList?.getFriend(b)?.name ??
        localizeWithParameter(
          localization,
          "catalog.marketplace.private.unknown_habbo",
          "Habbo #%id%",
          "id",
          String(b),
        );
      if (this._query !== "") {
        let T = this.text(this._marketplace.getDescriptionLocalizationKey(marketPlaceOfferData), "");
        if (!`${l} ${T} ${name}`.toLowerCase().includes(this._query)) continue;
      }
      let u = rowTemplate.clone();
      if (!(u instanceof ContainerController)) {
        u.dispose();
        continue;
      }
      let p = r
        ? this.text("shop.marketplace.offered_to.label", "Offered to:")
        : this.text("shop.marketplace.offered_by.label", "Offered by:");
      this.setCaption(u, "item_name", l);
      this.setCaption(u, "item_desc", `${p} ${name}`);
      this.setCaption(
        u,
        "item_price",
        localizeWithParameter(
          localization,
          "catalog.marketplace.offer.price_own_item",
          "Price: %price% Credits",
          "price",
          String(d.price),
        ),
      );
      let childByName = u.findChildByName("more_button");
      if (childByName != null) {
        childByName.visible = false;
      }
      let childByName2 = u.findChildByName("offer_count");
      if (childByName2 != null) {
        childByName2.visible = d.status === PrivateMarketplaceOffersView.OPEN;
        if (childByName2.visible) {
          childByName2.caption = formatMarketplaceOfferTimeLeft(d.timeLeftMinutes, this._catalog.localization);
        }
      }
      let childByName3 = u.findChildByName("item_desc");
      if (childByName3 != null) {
        childByName3.visible = true;
        childByName3.y = 19;
      }
      let I = u.findChildByName("item_usage_state");
      if (I != null) {
        I.y = childByName2?.visible ? childByName2.y + 12 : 42;
        if (d.isUsable) {
          u.height = Math.max(u.height, I.bottom + 1);
        }
      }
      updateItemUsageState(u, marketPlaceOfferData, this._catalog.localization);
      updateMarketplaceItemOverlays(u, marketPlaceOfferData);
      let C = u.findChildByName("buy_button");
      if (C != null) {
        C.width = 75;
        if (d.status === PrivateMarketplaceOffersView.OPEN) {
          C.caption = r ? this.text("catalog.marketplace.offer.pick", "Take back") : this.text("buy", "Buy");
          if (this._purchasePending.has(d.offerId) || (r && this._purchasePending.has("all"))) {
            C.disable();
          }
          C.addEventListener(WindowMouseEvent.CLICK, () => {
            if (r) {
              this.recallOffer(d.offerId, C);
            } else {
              this.buyPrivateOffer(marketPlaceOfferData, C);
            }
          });
        } else {
          C.caption =
            d.status === PrivateMarketplaceOffersView.SOLD
              ? this.text("shop.marketplace.own.offers.category.sold", "Sold")
              : this.text("shop.marketplace.own.offers.category.expired", "Expired");
          C.disable();
        }
      }
      list.addListItem(u);
      let W = PooledChatBubble(this._catalog.roomEngine, marketPlaceOfferData, {
        imageReady(T, k) {
          if (!u.disposed) {
            drawMarketplaceItemImage(u, k);
          }
          k.dispose();
        },
        imageFailed() {},
      });
      if (W?.data != null) {
        drawMarketplaceItemImage(u, W.data);
        W.data.dispose();
      }
    }
    list.visible = list.numListItems > 0;
    let o = Math.min(rowTemplate.width, list.visibleRegion.width);
    this.layoutToolbar(this._panel, list.numListItems, list.x + o);
    for (let i = 0; i < list.numListItems; i++) {
      let c = list.getListItemAt(i);
      if (c == null) continue;
      c.width = o;
      let childByName = c.findChildByName("buy_button");
      if (childByName != null) {
        let l = c.findChildByName("image_container")?.x ?? 0;
        childByName.x = c.width - childByName.width - l;
        childByName.y = Math.floor((c.height - childByName.height) / 2);
        for (let b of ["item_name", "item_desc", "item_price", "item_usage_state", "offer_count"]) {
          let childByName2 = c.findChildByName(b);
          if (childByName2 instanceof TextController) {
            childByName2.autoSize = "none";
            childByName2.width = Math.max(0, childByName.x - childByName2.x - l);
            childByName2.overflowReplace = "...";
          }
        }
      }
    }
    list.arrangeListItems();
  }
  layoutToolbar(e, t, r) {
    let childByName = e.findChildByName("refresh");
    let childByName2 = e.findChildByName("search_button");
    let childByName3 = e.findChildByName("search_border");
    if (childByName != null && childByName2 != null && childByName3 != null) {
      childByName.x = r - childByName.width;
      childByName2.x = childByName.x - childByName2.width - 6;
      childByName3.width = childByName2.x - 6;
    }
    let d = this._direction === "sent";
    let c = e.findChildByName("recall_all_button");
    if (c != null) {
      c.x = r - c.width;
      c.visible = d && !this._listLoadFailed;
      if (this.canRecallAll()) {
        c.enable();
      } else {
        c.disable();
      }
    }
    let f = e.findChildByName("price_sort");
    if (f != null) {
      f.x = r - f.width;
      f.visible = !d && !this._listLoadFailed;
    }
    let l = e.findChildByName("status");
    if (l != null) {
      let b = d ? c : f;
      l.width = (b?.visible ? b.x - 6 : r) - l.x;
      if (l instanceof TextController) {
        l.multiline = this._listLoadFailed;
        l.wordWrap = this._listLoadFailed;
        l.height = this._listLoadFailed ? 50 : 20;
      }
      l.caption = this.statusText(t);
    }
  }
  statusText(e) {
    return this._listLoadFailed
      ? this.text("catalog.marketplace.private.load_failed", "Could not load offers. Try Refresh.")
      : this._offers == null
        ? this.text("generic.loading", "Loading\u2026")
        : e > 0
          ? localizeWithParameter(
              this._catalog.localization,
              "catalog.marketplace.items_found",
              "Found %count% items",
              "count",
              String(e),
            )
          : this.text("catalog.marketplace.no_items", "No items found");
  }
  buyPrivateOffer(e, t) {
    if (!this._purchasePending.has(e.offerId)) {
      if (this._marketplace.isAccountSafetyLocked()) {
        this.alert("shop.marketplace.safety.lock", "Unlock your account to buy this offer.");
        return;
      }
      if (this._catalog.getPurse().credits < e.price) {
        this._catalog.showNotEnoughCreditsAlert();
        return;
      }
      this._marketplace.confirmBuy(e, () => {
        if (!(
          t.disposed ||
          this._panel == null ||
          this._direction !== "received" ||
          this._purchasePending.has(e.offerId)
        )) {
          this.sendPendingRequest("received", e.offerId, new BuyPrivateMarketplaceOfferMessageComposer(e.offerId), t);
        }
      });
    }
  }
  canRecallAll() {
    return (
      this._direction === "sent" &&
      this._offers?.some((e) => e.status === PrivateMarketplaceOffersView.OPEN) === true &&
      !Array.from(this._purchasePending.values()).some((e) => e.direction === "sent")
    );
  }
  recallOffer(e, t) {
    if (!(this._purchasePending.has(e) || this._purchasePending.has("all") || !t.isEnabled())) {
      this._catalog.windowManager?.confirm(
        this.text("shop.marketplace.my.private.offers", "My private offers"),
        e === "all"
          ? this.text(
              "shop.marketplace.recall.all.items",
              "Take back all your open private offers, including offers outside this search?",
            )
          : this.text(
              "shop.marketplace.recall.item",
              "Are you sure you want to recall this item from the marketplace?",
            ),
        0,
        (r, a) => {
          this.disposeDialog(r);
          if (
            !(a instanceof WindowEvent) ||
            a.type !== WindowEvent.WINDOW_EVENT_OK ||
            t.disposed ||
            !t.isEnabled() ||
            this._direction !== "sent" ||
            this._purchasePending.has("all") ||
            this._purchasePending.has(e)
          )
            return;
          let s =
            e === "all"
              ? new CancelAllPrivateMarketplaceOffersMessageComposer()
              : new CancelPrivateMarketplaceOfferMessageComposer(e);
          this.sendPendingRequest("sent", e, s, t);
        },
      );
    }
  }
  sendPendingRequest(e, t, r, a) {
    if (this._catalog.connection?.send(r) !== true) {
      this.alert("catalog.marketplace.private.send_failed", "Could not send the request. Try again.");
      return;
    }
    a.disable();
    let s = setTimeout(() => {
      this.clearPending(t);
      if (this._panel != null && this._direction === e) {
        this.request(e);
      }
    }, PrivateMarketplaceOffersView.REQUEST_TIMEOUT_MS);
    this._purchasePending.set(t, { direction: e, timeout: s });
    if (t === "all") {
      this.render();
    } else {
      if (e === "sent") {
        this._panel?.findChildByName("recall_all_button")?.disable();
      }
    }
  }
  clearPending(e) {
    clearTimeout(this._purchasePending.get(e)?.timeout);
    this._purchasePending.delete(e);
  }
  alert(e, t) {
    this._catalog.windowManager?.alert(
      this.text("catalog.marketplace.operation_failed.topic", "Marketplace"),
      this.text(e, t),
      0,
      (r) => this.disposeDialog(r),
    );
  }
  disposeDialog(e) {
    if (e != null && typeof e == "object" && "dispose" in e && typeof e.dispose == "function") {
      e.dispose();
    }
  }
  get list() {
    let childByName = this._panel?.findChildByName("offers");
    return childByName instanceof ScrollableItemListWindow ? childByName : null;
  }
  setCaption(e, t, r) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.caption = r;
    }
  }
  text(e, t) {
    let localization = this._catalog.localization?.getLocalization(e, t);
    return localization && localization !== e ? localization : t;
  }
};
