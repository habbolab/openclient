var CatalogPage = class CatalogPage {
  constructor(e, t, r, a, s, o, d, c = -1) {
    this._viewer = e;
    this._pageId = t;
    this._layoutCode = r;
    this._localization = a;
    this._offers = s;
    this._catalog = o;
    this._acceptSeasonCurrencyAsCredits = d;
    for (let f of this._offers) f.page = this;
    this._mode = c === -1 ? CatalogPage.MODE_NORMAL : c;
    this.init();
  }
  static {
    __name(this, "CatalogPage");
  }
  static LAYOUT_MAGIC_PREFIX = "layout_";
  static MODE_NORMAL = 0;
  static MODE_SEARCH = 1;
  _layout = null;
  _window = null;
  _widgets = [];
  _widgetEvents = new EventDispatcher(this);
  _searchPageId = 0;
  _itemGridCatalogWidget = null;
  _mode;
  get window() {
    return this._window;
  }
  get viewer() {
    return this._viewer;
  }
  get pageId() {
    return this._mode === CatalogPage.MODE_SEARCH ? CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH : this._pageId;
  }
  get layoutCode() {
    return this._layoutCode;
  }
  get offers() {
    return this._offers;
  }
  get localization() {
    return this._localization;
  }
  get links() {
    return this._localization.getLinks(this._layoutCode);
  }
  get hasLinks() {
    return this._localization.hasLinks(this._layoutCode);
  }
  get acceptSeasonCurrencyAsCredits() {
    return this._acceptSeasonCurrencyAsCredits;
  }
  get allowDragging() {
    return this._layoutCode !== "sold_ltd_items";
  }
  set searchPageId(e) {
    this._searchPageId = e;
  }
  get mode() {
    return this._mode;
  }
  get isBuilderPage() {
    return this._viewer.catalogType === CatalogType.BUILDER;
  }
  get selectedOffer() {
    return this._itemGridCatalogWidget?.selectedOffer ?? null;
  }
  _rd1c34ed2930966(e) {
    if (e.gridItem != null) {
      this._itemGridCatalogWidget?.select(e.gridItem, true);
    }
  }
  _r1755c172046b2c() {
    for (let e of this._widgets)
      if (e instanceof ProductViewCatalogWidget) {
        e._rdce9acb0854ff8();
      }
  }
  selectOffer(e) {
    if (this._itemGridCatalogWidget != null && e > -1)
      for (let t of this._offers)
        if (t.offerId === e) {
          this._rd1c34ed2930966(t);
        }
    if (this._window?.findChildByName(CatalogWidgetEnum.TROPHY) != null) {
      let t = this._window.findChildByName("input_text");
      t?.focus();
      t?.activate();
    }
  }
  dispose() {
    for (let e of this._widgets) e.dispose();
    this._widgets = [];
    this._itemGridCatalogWidget = null;
    this._localization.dispose();
    for (let e of this._offers) e.dispose();
    this._offers = [];
    this._window?.dispose();
    this._window = null;
    this._widgetEvents = new EventDispatcher(this);
    this._viewer = null;
    this._layout = null;
    this._pageId = 0;
    this._layoutCode = "";
    this._acceptSeasonCurrencyAsCredits = false;
  }
  init() {
    if (this.createWindow(this.layoutCode)) {
      this.createWidgets();
    }
  }
  closed() {
    for (let e of this._widgets) e.closed();
  }
  dispatchWidgetEvent(e) {
    return this._widgetEvents.dispatchEvent(e);
  }
  replaceOffers(e, t = false) {
    if (t) for (let r of this._offers) r.dispose();
    this._offers = e;
  }
  updateLimitedItemsLeft(e, t) {
    for (let r of this._offers)
      if (r.offerId === e && r.product != null) {
        r.product.uniqueLimitedItemsLeft = t;
        this._widgetEvents.dispatchEvent(new ProductOfferUpdatedEvent(r));
        return;
      }
  }
  createWindow(e) {
    let t = this._viewer.catalog;
    if (e === "frontpage4") {
      e = "frontpage_featured";
    }
    let r = `${CatalogPage.LAYOUT_MAGIC_PREFIX}${e}`;
    if (this._viewer.viewerTags.indexOf("UBUNTU") > -1) {
      if (!t.assets.hasAsset(r)) {
        r = `old_${r}`;
      }
    } else {
      r = `old_${r}`;
    }
    let a = t.assets.getAssetByName(r) ?? null;
    if (!(a instanceof XmlAsset)) return false;
    let s = a.content;
    return s instanceof xmlFactory
      ? ((this._layout = s), (this._window = t.windowManager.buildFromXML(this._layout)), this._window != null)
      : false;
  }
  createWidgets() {
    this.createWidgetsRecursion(this._window);
    this.initializeWidgets();
  }
  createWidgetsRecursion(e) {
    if (e != null)
      for (let t = 0; t < e.numChildren; t++) {
        let r = e.getChildAt(t);
        if (r != null) {
          this.createWidget(r);
          this.createWidgetsRecursion(r);
        }
      }
  }
  createWidget(e) {
    switch (e.name) {
      case CatalogWidgetEnum.ACTIVITY_POINT_DISPLAY:
        this._widgets.push(new ActivityPointDisplayCatalogWidget(e));
        break;
      case CatalogWidgetEnum.ADDON_BADGE_VIEW:
        this._widgets.push(new AddOnBadgeViewCatalogWidget(e));
        break;
      case CatalogWidgetEnum.BUILDER:
        this._widgets.push(new BuilderCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_ADDONS:
        this._widgets.push(new BuilderAddonsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_LOYALTY:
        this._widgets.push(new BuilderLoyaltyCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_SUBSCRIPTION:
        this._widgets.push(new BuilderSubscriptionCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.BUNDLE_GRID_SCROLL:
        this._widgets.push(new BundleGridViewCatalogWidget(e));
        break;
      case CatalogWidgetEnum.BUNDLE_PURCHASE_EXTRA_INFO:
        this._widgets.push(new BundlePurchaseExtraInfoWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.ITEM_GRID:
        if (this._itemGridCatalogWidget == null) {
          this._itemGridCatalogWidget = new ItemGridCatalogWidget(
            e,
            this._catalog.sessionDataManager,
            this._viewer.catalogType,
          );
          this._widgets.push(this._itemGridCatalogWidget);
        }
        break;
      case CatalogWidgetEnum.FIRST_PRODUCT_AUTO_SELECTOR:
        this._widgets.push(new FirstProductSelectorCatalogWidget(e));
        break;
      case CatalogWidgetEnum.CLUB_BUY:
        this._widgets.push(new ClubBuyCatalogWidget(e));
        break;
      case CatalogWidgetEnum.CLUB_GIFTS:
        if (this._catalog.clubGiftController != null) {
          this._widgets.push(new ClubGiftWidget(e, this._catalog.clubGiftController, this._catalog));
        }
        break;
      case CatalogWidgetEnum.RECOLORABLE_FURNITURE:
        this._widgets.push(new RecolorableFurnitureCatalogWidget(e));
        break;
      case CatalogWidgetEnum.COLOUR_GRID:
        this._widgets.push(new ColourGridCatalogWidget(e));
        break;
      case CatalogWidgetEnum.FEATURED_ITEMS:
        this._widgets.push(new FeaturedItemsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.BUY_GUILD:
        this._widgets.push(new BuyGuildWidget(e));
        break;
      case CatalogWidgetEnum.GUILD_BADGE_VIEW:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(new GuildBadgeViewCatalogWidget(e, this._catalog.groupMembershipsController));
        }
        break;
      case CatalogWidgetEnum.GUILD_FORUM_SELECTOR:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(new GuildForumSelectorCatalogWidget(e, this._catalog.groupMembershipsController));
        }
        break;
      case CatalogWidgetEnum.GUILD_SELECTOR:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(new GuildSelectorCatalogWidget(e, this._catalog.groupMembershipsController));
        }
        break;
      case CatalogWidgetEnum.MARKET_PLACE:
        this._widgets.push(new MarketPlaceCatalogWidget(e));
        break;
      case CatalogWidgetEnum.MARKET_PLACE_OWN_ITEMS:
        this._widgets.push(new MarketPlaceOwnItemsCatalogWidget(e));
        break;
      case CatalogWidgetEnum.MARKETPLACE_PRIVATE:
        this._widgets.push(new PrivateMarketPlaceOffersCatalogWidget(e));
        break;
      case CatalogWidgetEnum.LOYALTY_VIP_BUY:
        this._widgets.push(new LoyaltyVipBuyCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.MAD_MONEY:
        this._widgets.push(new MadMoneyCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.NEW_PETS:
        this._widgets.push(new NewPetsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.PET_PREVIEW:
        this._widgets.push(new PetPreviewCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.PETS:
        this._widgets.push(new PetsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.PURCHASE:
        this._widgets.push(new PurchaseCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.RECYCLER:
        this._widgets.push(new RecyclerCatalogWidget(e));
        break;
      case CatalogWidgetEnum.RECYCLER_PRIZES:
        this._widgets.push(new RecyclerPrizesCatalogWidget(e));
        break;
      case CatalogWidgetEnum.REDEEM_ITEM_CODE:
        this._widgets.push(new RedeemItemCodeCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.ROOMADS:
        this._widgets.push(new RoomAdsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.ROOM_PREVIEW:
        this._widgets.push(new RoomPreviewCatalogWidget(e));
        break;
      case CatalogWidgetEnum.PRODUCT_VIEW:
        this._widgets.push(new ProductViewCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SINGLE_VIEW:
        this._widgets.push(new SingleViewCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SIMPLE_PRICE:
        this._widgets.push(new SimplePriceCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SOLD_LIMITED_ITEMS:
        this._widgets.push(new SoldLtdItemsCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SONG_DISK_PRODUCT_VIEW:
        this._widgets.push(new SongDiskProductViewCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SPACES_NEW:
        this._widgets.push(new SpacesNewCatalogWidget(e, this._catalog.sessionDataManager, this._viewer.catalogType));
        break;
      case CatalogWidgetEnum.SPINNER:
        this._widgets.push(new SpinnerCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.SPECIAL_INFO:
        this._widgets.push(new SpecialInfoWidget(e));
        break;
      case CatalogWidgetEnum.TEXT_INPUT:
        this._widgets.push(new TextInputCatalogWidget(e));
        break;
      case CatalogWidgetEnum.TOTAL_PRICE:
        this._widgets.push(new TotalPriceWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.TRAX_PREVIEW:
        this._widgets.push(new TraxPreviewCatalogWidget(e, this._catalog.soundManager));
        break;
      case CatalogWidgetEnum.TROPHY:
        this._widgets.push(new TrophyCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.LIMITED_ITEM:
        this._widgets.push(new UniqueLimitedItemWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.USER_BADGE_SELECTOR:
        this._widgets.push(new UserBadgeSelectorCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.VIP_BUY:
        this._widgets.push(new VipBuyCatalogWidget(e, this._catalog));
        break;
      case CatalogWidgetEnum.VIP_GIFT:
        this._widgets.push(new VipBuyCatalogWidget(e, this._catalog, true));
        break;
      case CatalogWidgetEnum.WARNING:
        this._widgets.push(new WarningCatalogWidget(e));
        break;
    }
  }
  initializeWidgets() {
    let e = [];
    if (this._layoutCode === "default_3x3_color_grouping") {
      let t = this._window.findChildByName(CatalogWidgetEnum.ITEM_GRID);
      let r = 3;
      t.height = 64 - r;
      let a = this._window.findChildByName(CatalogWidgetEnum.COLOUR_GRID);
      a.visible = true;
      a.width = 360;
      a.x = t.x;
      a.y = t.y + t.height + r;
      a.height = 91;
      this._widgets.push(new ColourGridCatalogWidget(a));
    }
    for (let t of this._widgets) {
      t.page = this;
      t.events = this._widgetEvents;
      if (!t.init()) {
        e.push(t);
      }
    }
    this.removeWidgets(e);
    this.initializeLocalizations();
    this._widgetEvents.dispatchEvent(new CatalogWidgetEvent(CatalogWidgetEventEnum.WIDGETS_INITIALIZED));
  }
  initializeLocalizations() {
    if (this._window == null) return;
    let e = new LocalizationCatalogWidget(this._window, this._catalog);
    this._widgets.push(e);
    e.page = this;
    e.events = this._widgetEvents;
    e.init();
  }
  removeWidgets(e) {
    if (!(e.length === 0 || this._window == null)) {
      for (let t of this._widgets)
        if (t.window != null) {
          for (let r of e)
            if (r.window != null && r.window.getChildIndex(t.window) >= 0) {
              if (e.indexOf(t) < 0) {
                e.push(t);
              }
              break;
            }
        }
      for (let t of e) {
        if (t.window != null) {
          this._window.removeChild(t.window);
          t.window.dispose();
        }
        let r = this._widgets.indexOf(t);
        if (r >= 0) {
          this._widgets.splice(r, 1);
        }
        t.dispose();
      }
    }
  }
};
