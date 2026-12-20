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
      let privateMarketplaceOffers = this._catalog.assets.getAssetByName("private_marketplace_offers");
      let xml = privateMarketplaceOffers instanceof XmlAsset ? privateMarketplaceOffers.content : null;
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
      let refresh = panel.findChildByName("refresh");
      if (refresh != null) {
        refresh.caption = this.text("generic.refresh", "Refresh");
        refresh.addEventListener(WindowMouseEvent.CLICK, () => this.request(this._direction));
      }
      let recallAllButton = panel.findChildByName("recall_all_button");
      if (recallAllButton != null) {
        recallAllButton.caption = this.text("shop.marketplace.recall.all.button", "Recall all");
        recallAllButton.addEventListener(WindowMouseEvent.CLICK, () => this.recallOffer("all", recallAllButton));
      }
      this.setupSearch(panel);
      let priceSort = panel.findChildByName("price_sort");
      if (priceSort instanceof DropMenuController) {
        priceSort.populate([
          this.text("shop.marketplace.sort.label", "Sort by:"),
          this.text("shop.marketplace.highest.price", "Most expensive"),
          this.text("shop.marketplace.lowest.price", "Least expensive"),
        ]);
        priceSort.selection = 0;
        priceSort.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => this.render());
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
    let searchInput = panel.findChildByName("search_input");
    let searchButton = panel.findChildByName("search_button");
    let clearSearch = panel.findChildByName("clear_search");
    if (!(searchInput instanceof TextFieldController) || searchButton == null || clearSearch == null) return;
    let applySearch = __name(() => {
      this._query = searchInput.text.trim().toLowerCase();
      clearSearch.visible = searchInput.text.length > 0;
      this.render();
    }, "apply");
    searchButton.caption = this.text("generic.search", "Search");
    searchButton.addEventListener(WindowMouseEvent.CLICK, applySearch);
    searchInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, (event) => {
      if (event instanceof WindowKeyboardEvent && event.keyCode === Keyboard.ENTER) {
        applySearch();
      }
    });
    searchInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
      clearSearch.visible = searchInput.text.length > 0;
      if (!clearSearch.visible && this._query !== "") {
        applySearch();
      }
    });
    clearSearch.addEventListener(WindowMouseEvent.CLICK, () => {
      searchInput.text = "";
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
    let priceSort = this._panel.findChildByName("price_sort");
    let offers = this._offers ?? [];
    if (!isSent && priceSort instanceof DropMenuController && priceSort.selection > 0) {
      let sortAscending = priceSort.selection === 2;
      offers = [...offers].sort((first, second) =>
        sortAscending ? first.price - second.price : second.price - first.price,
      );
    }
    for (let offer of offers) {
      let marketPlaceOfferData = new MarketPlaceOfferData(
        offer.offerId,
        offer.furniId,
        offer.furniType,
        offer.extraData,
        offer.stuffData,
        offer.price,
        offer.status,
        offer.averagePrice,
        1,
        offer.isUsable,
        offer.isUsed,
      );
      let localization = this._catalog.localization;
      let furniName =
        this.text(this._marketplace.getNameLocalizationKey(marketPlaceOfferData), "") ||
        localizeWithParameter(
          localization,
          "catalog.marketplace.private.unknown_furni",
          "Furniture #%id%",
          "id",
          String(offer.furniId),
        );
      let avatarId = isSent ? offer.targetAvatarId : offer.ownerAvatarId;
      let name =
        this._catalog.friendList?.getFriend(avatarId)?.name ??
        localizeWithParameter(
          localization,
          "catalog.marketplace.private.unknown_habbo",
          "Habbo #%id%",
          "id",
          String(avatarId),
        );
      if (this._query !== "") {
        let description = this.text(this._marketplace.getDescriptionLocalizationKey(marketPlaceOfferData), "");
        if (!`${furniName} ${description} ${name}`.toLowerCase().includes(this._query)) continue;
      }
      let row = rowTemplate.clone();
      if (!(row instanceof ContainerController)) {
        row.dispose();
        continue;
      }
      let offeredLabel = isSent
        ? this.text("shop.marketplace.offered_to.label", "Offered to:")
        : this.text("shop.marketplace.offered_by.label", "Offered by:");
      this.setCaption(row, "item_name", furniName);
      this.setCaption(row, "item_desc", `${offeredLabel} ${name}`);
      this.setCaption(
        row,
        "item_price",
        localizeWithParameter(
          localization,
          "catalog.marketplace.offer.price_own_item",
          "Price: %price% Credits",
          "price",
          String(offer.price),
        ),
      );
      let moreButton = row.findChildByName("more_button");
      if (moreButton != null) {
        moreButton.visible = false;
      }
      let offerCount = row.findChildByName("offer_count");
      if (offerCount != null) {
        offerCount.visible = offer.status === PrivateMarketplaceOffersView.OPEN;
        if (offerCount.visible) {
          offerCount.caption = formatMarketplaceOfferTimeLeft(offer.timeLeftMinutes, this._catalog.localization);
        }
      }
      let itemDescription = row.findChildByName("item_desc");
      if (itemDescription != null) {
        itemDescription.visible = true;
        itemDescription.y = 19;
      }
      let usageState = row.findChildByName("item_usage_state");
      if (usageState != null) {
        usageState.y = offerCount?.visible ? offerCount.y + 12 : 42;
        if (offer.isUsable) {
          row.height = Math.max(row.height, usageState.bottom + 1);
        }
      }
      updateItemUsageState(row, marketPlaceOfferData, this._catalog.localization);
      updateMarketplaceItemOverlays(row, marketPlaceOfferData);
      let buyButton = row.findChildByName("buy_button");
      if (buyButton != null) {
        buyButton.width = 75;
        if (offer.status === PrivateMarketplaceOffersView.OPEN) {
          buyButton.caption = isSent
            ? this.text("catalog.marketplace.offer.pick", "Take back")
            : this.text("buy", "Buy");
          if (this._purchasePending.has(offer.offerId) || (isSent && this._purchasePending.has("all"))) {
            buyButton.disable();
          }
          buyButton.addEventListener(WindowMouseEvent.CLICK, () => {
            if (isSent) {
              this.recallOffer(offer.offerId, buyButton);
            } else {
              this.buyPrivateOffer(marketPlaceOfferData, buyButton);
            }
          });
        } else {
          buyButton.caption =
            offer.status === PrivateMarketplaceOffersView.SOLD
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
      let buyButton = item.findChildByName("buy_button");
      if (buyButton != null) {
        let imageContainerX = item.findChildByName("image_container")?.x ?? 0;
        buyButton.x = item.width - buyButton.width - imageContainerX;
        buyButton.y = Math.floor((item.height - buyButton.height) / 2);
        for (let childName of ["item_name", "item_desc", "item_price", "item_usage_state", "offer_count"]) {
          let child = item.findChildByName(childName);
          if (child instanceof TextController) {
            child.autoSize = "none";
            child.width = Math.max(0, buyButton.x - child.x - imageContainerX);
            child.overflowReplace = "...";
          }
        }
      }
    }
    list.arrangeListItems();
  }
  layoutToolbar(panel, itemCount, rightEdge) {
    let refresh = panel.findChildByName("refresh");
    let searchButton = panel.findChildByName("search_button");
    let searchBorder = panel.findChildByName("search_border");
    if (refresh != null && searchButton != null && searchBorder != null) {
      refresh.x = rightEdge - refresh.width;
      searchButton.x = refresh.x - searchButton.width - 6;
      searchBorder.width = searchButton.x - 6;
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
    let offers = this._panel?.findChildByName("offers");
    return offers instanceof ScrollableItemListWindow ? offers : null;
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
