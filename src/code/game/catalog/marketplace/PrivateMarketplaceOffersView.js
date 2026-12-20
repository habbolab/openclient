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
  open(container, direction, isEmbedded) {
    if (this._panel?.parent !== container) {
      this.close();
      let assetByName = this._catalog.assets.getAssetByName("private_marketplace_offers");
      let xml = assetByName instanceof XmlAsset ? assetByName.content : null;
      let panel = xml == null ? null : this._catalog.windowManager?.buildFromXML(xml);
      if (!(panel instanceof ContainerController)) {
        panel?.dispose();
        return false;
      }
      this._panel = panel;
      container.addChild(panel);
      panel.width = container.width;
      panel.height = container.height;
      this._rowTemplate = buildMarketplaceOfferRow(this._catalog, isEmbedded);
      if (this._rowTemplate == null) {
        this.close();
        return false;
      }
      let childByName = panel.findChildByName("refresh");
      if (childByName != null) {
        childByName.caption = this.text("generic.refresh", "Refresh");
        childByName.addEventListener(WindowMouseEvent.CLICK, () => this.request(this._direction));
      }
      let childByName2 = panel.findChildByName("recall_all_button");
      if (childByName2 != null) {
        childByName2.caption = this.text("shop.marketplace.recall.all.button", "Recall all");
        childByName2.addEventListener(WindowMouseEvent.CLICK, () => this.recallOffer("all", childByName2));
      }
      this.setupSearch(panel);
      let childByName3 = panel.findChildByName("price_sort");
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
    this.request(direction);
    return true;
  }
  dispose() {
    this.close();
    for (let { timeout } of this._purchasePending.values()) clearTimeout(timeout);
    this._purchasePending.clear();
  }
  setOffers(direction, offers) {
    if (this._panel != null && this._direction === direction) {
      clearTimeout(this._loadTimeout);
      this._listLoadFailed = false;
      this._offers = offers;
      this.render();
    }
  }
  onBuyResult(result, offerId) {
    this.clearPending(offerId);
    if (result === 4) {
      this._catalog.showNotEnoughCreditsAlert();
    } else {
      if (result !== 1) {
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
  onCancelResult(success, offerIds) {
    this.clearPending("all");
    for (let offerId of offerIds) this.clearPending(offerId);
    if (!success) {
      this.alert("catalog.marketplace.cancel_failed", "This private offer could not be cancelled.");
    }
    if (this._panel != null && this._direction === "sent") {
      this.request("sent");
    }
  }
  close(container) {
    if (!(container != null && this._panel?.parent !== container)) {
      clearTimeout(this._loadTimeout);
      this._rowTemplate?.dispose();
      this._rowTemplate = null;
      this._panel?.dispose();
      this._panel = null;
      this._offers = null;
      this._query = "";
    }
  }
  setupSearch(panel) {
    let childByName = panel.findChildByName("search_input");
    let childByName2 = panel.findChildByName("search_button");
    let childByName3 = panel.findChildByName("clear_search");
    if (!(childByName instanceof TextFieldController) || childByName2 == null || childByName3 == null) return;
    let applySearch = __name(() => {
      this._query = childByName.text.trim().toLowerCase();
      childByName3.visible = childByName.text.length > 0;
      this.render();
    }, "apply");
    childByName2.caption = this.text("generic.search", "Search");
    childByName2.addEventListener(WindowMouseEvent.CLICK, applySearch);
    childByName.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, (event) => {
      if (event instanceof WindowKeyboardEvent && event.keyCode === Keyboard.ENTER) {
        applySearch();
      }
    });
    childByName.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
      childByName3.visible = childByName.text.length > 0;
      if (!childByName3.visible && this._query !== "") {
        applySearch();
      }
    });
    childByName3.addEventListener(WindowMouseEvent.CLICK, () => {
      childByName.text = "";
      applySearch();
    });
  }
  request(direction) {
    clearTimeout(this._loadTimeout);
    this._direction = direction;
    this._offers = null;
    let requestSent =
      this._catalog.connection?.send(
        direction === "received"
          ? new GetReceivedPrivateMarketplaceOffersMessageComposer()
          : new GetSentPrivateMarketplaceOffersMessageComposer(),
      ) === true;
    this._listLoadFailed = !requestSent;
    if (requestSent) {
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
    let isSent = this._direction === "sent";
    let childByName = this._panel.findChildByName("price_sort");
    let offers = this._offers ?? [];
    if (!isSent && childByName instanceof DropMenuController && childByName.selection > 0) {
      let d = childByName.selection === 2;
      offers = [...offers].sort((first, second) => (d ? first.price - second.price : second.price - first.price));
    }
    for (let d of offers) {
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
      let b = isSent ? d.targetAvatarId : d.ownerAvatarId;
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
        let description = this.text(this._marketplace.getDescriptionLocalizationKey(marketPlaceOfferData), "");
        if (!`${l} ${description} ${name}`.toLowerCase().includes(this._query)) continue;
      }
      let row = rowTemplate.clone();
      if (!(row instanceof ContainerController)) {
        row.dispose();
        continue;
      }
      let offeredLabel = isSent
        ? this.text("shop.marketplace.offered_to.label", "Offered to:")
        : this.text("shop.marketplace.offered_by.label", "Offered by:");
      this.setCaption(row, "item_name", l);
      this.setCaption(row, "item_desc", `${offeredLabel} ${name}`);
      this.setCaption(
        row,
        "item_price",
        localizeWithParameter(
          localization,
          "catalog.marketplace.offer.price_own_item",
          "Price: %price% Credits",
          "price",
          String(d.price),
        ),
      );
      let childByName = row.findChildByName("more_button");
      if (childByName != null) {
        childByName.visible = false;
      }
      let childByName2 = row.findChildByName("offer_count");
      if (childByName2 != null) {
        childByName2.visible = d.status === PrivateMarketplaceOffersView.OPEN;
        if (childByName2.visible) {
          childByName2.caption = formatMarketplaceOfferTimeLeft(d.timeLeftMinutes, this._catalog.localization);
        }
      }
      let childByName3 = row.findChildByName("item_desc");
      if (childByName3 != null) {
        childByName3.visible = true;
        childByName3.y = 19;
      }
      let usageState = row.findChildByName("item_usage_state");
      if (usageState != null) {
        usageState.y = childByName2?.visible ? childByName2.y + 12 : 42;
        if (d.isUsable) {
          row.height = Math.max(row.height, usageState.bottom + 1);
        }
      }
      updateItemUsageState(row, marketPlaceOfferData, this._catalog.localization);
      updateMarketplaceItemOverlays(row, marketPlaceOfferData);
      let buyButton = row.findChildByName("buy_button");
      if (buyButton != null) {
        buyButton.width = 75;
        if (d.status === PrivateMarketplaceOffersView.OPEN) {
          buyButton.caption = isSent
            ? this.text("catalog.marketplace.offer.pick", "Take back")
            : this.text("buy", "Buy");
          if (this._purchasePending.has(d.offerId) || (isSent && this._purchasePending.has("all"))) {
            buyButton.disable();
          }
          buyButton.addEventListener(WindowMouseEvent.CLICK, () => {
            if (isSent) {
              this.recallOffer(d.offerId, buyButton);
            } else {
              this.buyPrivateOffer(marketPlaceOfferData, buyButton);
            }
          });
        } else {
          buyButton.caption =
            d.status === PrivateMarketplaceOffersView.SOLD
              ? this.text("shop.marketplace.own.offers.category.sold", "Sold")
              : this.text("shop.marketplace.own.offers.category.expired", "Expired");
          buyButton.disable();
        }
      }
      list.addListItem(row);
      let icon = PooledChatBubble(this._catalog.roomEngine, marketPlaceOfferData, {
        imageReady(requestId, image) {
          if (!row.disposed) {
            drawMarketplaceItemImage(row, image);
          }
          image.dispose();
        },
        imageFailed() {},
      });
      if (icon?.data != null) {
        drawMarketplaceItemImage(row, icon.data);
        icon.data.dispose();
      }
    }
    list.visible = list.numListItems > 0;
    let rowWidth = Math.min(rowTemplate.width, list.visibleRegion.width);
    this.layoutToolbar(this._panel, list.numListItems, list.x + rowWidth);
    for (let i = 0; i < list.numListItems; i++) {
      let item = list.getListItemAt(i);
      if (item == null) continue;
      item.width = rowWidth;
      let childByName = item.findChildByName("buy_button");
      if (childByName != null) {
        let l = item.findChildByName("image_container")?.x ?? 0;
        childByName.x = item.width - childByName.width - l;
        childByName.y = Math.floor((item.height - childByName.height) / 2);
        for (let b of ["item_name", "item_desc", "item_price", "item_usage_state", "offer_count"]) {
          let childByName2 = item.findChildByName(b);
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
  layoutToolbar(panel, itemCount, rightEdge) {
    let childByName = panel.findChildByName("refresh");
    let childByName2 = panel.findChildByName("search_button");
    let childByName3 = panel.findChildByName("search_border");
    if (childByName != null && childByName2 != null && childByName3 != null) {
      childByName.x = rightEdge - childByName.width;
      childByName2.x = childByName.x - childByName2.width - 6;
      childByName3.width = childByName2.x - 6;
    }
    let isSent = this._direction === "sent";
    let recallAllButton = panel.findChildByName("recall_all_button");
    if (recallAllButton != null) {
      recallAllButton.x = rightEdge - recallAllButton.width;
      recallAllButton.visible = isSent && !this._listLoadFailed;
      if (this.canRecallAll()) {
        recallAllButton.enable();
      } else {
        recallAllButton.disable();
      }
    }
    let priceSort = panel.findChildByName("price_sort");
    if (priceSort != null) {
      priceSort.x = rightEdge - priceSort.width;
      priceSort.visible = !isSent && !this._listLoadFailed;
    }
    let status = panel.findChildByName("status");
    if (status != null) {
      let anchor = isSent ? recallAllButton : priceSort;
      status.width = (anchor?.visible ? anchor.x - 6 : rightEdge) - status.x;
      if (status instanceof TextController) {
        status.multiline = this._listLoadFailed;
        status.wordWrap = this._listLoadFailed;
        status.height = this._listLoadFailed ? 50 : 20;
      }
      status.caption = this.statusText(itemCount);
    }
  }
  statusText(itemCount) {
    return this._listLoadFailed
      ? this.text("catalog.marketplace.private.load_failed", "Could not load offers. Try Refresh.")
      : this._offers == null
        ? this.text("generic.loading", "Loading\u2026")
        : itemCount > 0
          ? localizeWithParameter(
              this._catalog.localization,
              "catalog.marketplace.items_found",
              "Found %count% items",
              "count",
              String(itemCount),
            )
          : this.text("catalog.marketplace.no_items", "No items found");
  }
  buyPrivateOffer(offer, button) {
    if (!this._purchasePending.has(offer.offerId)) {
      if (this._marketplace.isAccountSafetyLocked()) {
        this.alert("shop.marketplace.safety.lock", "Unlock your account to buy this offer.");
        return;
      }
      if (this._catalog.getPurse().credits < offer.price) {
        this._catalog.showNotEnoughCreditsAlert();
        return;
      }
      this._marketplace.confirmBuy(offer, () => {
        if (!(
          button.disposed ||
          this._panel == null ||
          this._direction !== "received" ||
          this._purchasePending.has(offer.offerId)
        )) {
          this.sendPendingRequest(
            "received",
            offer.offerId,
            new BuyPrivateMarketplaceOfferMessageComposer(offer.offerId),
            button,
          );
        }
      });
    }
  }
  canRecallAll() {
    return (
      this._direction === "sent" &&
      this._offers?.some((offer) => offer.status === PrivateMarketplaceOffersView.OPEN) === true &&
      !Array.from(this._purchasePending.values()).some((pending) => pending.direction === "sent")
    );
  }
  recallOffer(offerId, button) {
    if (!(this._purchasePending.has(offerId) || this._purchasePending.has("all") || !button.isEnabled())) {
      this._catalog.windowManager?.confirm(
        this.text("shop.marketplace.my.private.offers", "My private offers"),
        offerId === "all"
          ? this.text(
              "shop.marketplace.recall.all.items",
              "Take back all your open private offers, including offers outside this search?",
            )
          : this.text(
              "shop.marketplace.recall.item",
              "Are you sure you want to recall this item from the marketplace?",
            ),
        0,
        (dialog, event) => {
          this.disposeDialog(dialog);
          if (
            !(event instanceof WindowEvent) ||
            event.type !== WindowEvent.WINDOW_EVENT_OK ||
            button.disposed ||
            !button.isEnabled() ||
            this._direction !== "sent" ||
            this._purchasePending.has("all") ||
            this._purchasePending.has(offerId)
          )
            return;
          let composer =
            offerId === "all"
              ? new CancelAllPrivateMarketplaceOffersMessageComposer()
              : new CancelPrivateMarketplaceOfferMessageComposer(offerId);
          this.sendPendingRequest("sent", offerId, composer, button);
        },
      );
    }
  }
  sendPendingRequest(direction, pendingKey, composer, button) {
    if (this._catalog.connection?.send(composer) !== true) {
      this.alert("catalog.marketplace.private.send_failed", "Could not send the request. Try again.");
      return;
    }
    button.disable();
    let timeout = setTimeout(() => {
      this.clearPending(pendingKey);
      if (this._panel != null && this._direction === direction) {
        this.request(direction);
      }
    }, PrivateMarketplaceOffersView.REQUEST_TIMEOUT_MS);
    this._purchasePending.set(pendingKey, { direction, timeout });
    if (pendingKey === "all") {
      this.render();
    } else {
      if (direction === "sent") {
        this._panel?.findChildByName("recall_all_button")?.disable();
      }
    }
  }
  clearPending(key) {
    clearTimeout(this._purchasePending.get(key)?.timeout);
    this._purchasePending.delete(key);
  }
  alert(key, fallback) {
    this._catalog.windowManager?.alert(
      this.text("catalog.marketplace.operation_failed.topic", "Marketplace"),
      this.text(key, fallback),
      0,
      (dialog) => this.disposeDialog(dialog),
    );
  }
  disposeDialog(dialog) {
    if (dialog != null && typeof dialog == "object" && "dispose" in dialog && typeof dialog.dispose == "function") {
      dialog.dispose();
    }
  }
  get list() {
    let childByName = this._panel?.findChildByName("offers");
    return childByName instanceof ScrollableItemListWindow ? childByName : null;
  }
  setCaption(row, childName, caption) {
    let childByName = row.findChildByName(childName);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  text(key, fallback) {
    let localization = this._catalog.localization?.getLocalization(key, fallback);
    return localization && localization !== key ? localization : fallback;
  }
};
