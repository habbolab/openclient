var GuildSelectorCatalogWidget = class GuildSelectorCatalogWidget extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._guildMembershipsController = r;
  }
  static {
    __name(this, "GuildSelectorCatalogWidget");
  }
  static CATALOG_PAGE_LAYOUT_WIDGET_NAME = "guild_selector";
  static GUILD_SELECTOR_WIDGET_ITEM = "guild_selector_widget_item";
  static GUILD_COLORS_BMP_BORDER_COLOR = 0;
  static GUILD_COLORS_BMP_BORDER_WIDTH = 1;
  static GUILD_COLORS_BMP_HEIGHT = 14;
  static GUILD_COLORS_BMP_WIDTH = 21;
  _guildDropMenu = null;
  _groupMemberships = [];
  _guildSelector = null;
  _membersOnlyInfo = null;
  _selection = -1;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
      this.page?.dispatchWidgetEvent?.(
        new CatalogWidgetGuildSelectedEvent(CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED, "", "", ""),
      );
      if (this._guildDropMenu != null) {
        this._guildDropMenu.procedure = null;
        this._guildDropMenu = null;
      }
      this._guildSelector = null;
      this._membersOnlyInfo = null;
      if (this._guildMembershipsController != null) {
        this._guildMembershipsController.unregisterGuildSelectorWidget(this);
        this._guildMembershipsController = null;
      }
    }
    super.dispose();
  }
  init() {
    return super.init()
      ? (this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        this.attachWidgetView(CatalogWidgetEnum.GUILD_SELECTOR),
        (this._guildSelector = this.window?.findChildByName("guild_selector") ?? null),
        (this._membersOnlyInfo = this.window?.findChildByName("members_only") ?? null),
        (this.window?.findChildByName("find_groups_button") ?? null)?.addEventListener?.(
          WindowMouseEvent.CLICK,
          this.onFindGroups,
        ),
        (this._guildDropMenu = this._window?.findChildByName(
          GuildSelectorCatalogWidget.CATALOG_PAGE_LAYOUT_WIDGET_NAME,
        )),
        this._guildDropMenu != null && (this._guildDropMenu.procedure = this.dropMenuEventProc),
        this._guildSelector != null && (this._guildSelector.visible = false),
        this._membersOnlyInfo != null && (this._membersOnlyInfo.visible = false),
        true)
      : false;
  }
  populateAndSelectFavorite(t) {
    let r = -1;
    this._groupMemberships = this.filterGroupMemberships(t);
    let a = t.length > 0;
    this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, a));
    if (this._guildSelector != null) {
      this._guildSelector.visible = a;
    }
    if (this._membersOnlyInfo != null) {
      this._membersOnlyInfo.visible = !a;
    }
    let s = this._guildDropMenu?.numMenuItems ?? 0;
    for (let o = 0; o < s; o++) this._guildDropMenu?.removeMenuItemAt(0);
    for (let o = 0; o < this._groupMemberships.length; o++) {
      let d = this._groupMemberships[o];
      this._guildDropMenu?.addMenuItem(this.createDropmenuItemWindow(d));
      if (d.favourite) {
        r = o;
      }
    }
    if (this._guildDropMenu != null) {
      if (this._selection === -1) {
        if (r !== -1) {
          this._guildDropMenu.selection = r;
        } else {
          if (this._guildDropMenu.numMenuItems > 0) {
            this._guildDropMenu.selection = 0;
          }
        }
      } else {
        this._guildDropMenu.selection = this._selection;
      }
    }
  }
  selectFirstOffer() {
    if (this.page != null && this.page.offers.length > 0) {
      this.page.selectOffer(this.page.offers[0].offerId);
    }
  }
  filterGroupMemberships(t) {
    return t;
  }
  selectGroup(t) {
    this.page?.dispatchWidgetEvent?.(
      new CatalogWidgetGuildSelectedEvent(t.groupId, t.primaryColor, t.secondaryColor, t.badgeCode),
    );
    this.page?.dispatchWidgetEvent?.(
      new SetRoomPreviewerStuffDataEvent(
        this.getPreviewerStuffData(t.groupId, t.primaryColor, t.secondaryColor, t.badgeCode),
      ),
    );
    this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(t.groupId.toString()));
  }
  onWidgetsInitialized = __name((t) => {
    this._guildMembershipsController?.registerGuildSelectorWidget(this);
    this.events?.dispatchEvent?.(new CatalogWidgetEvent(CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY));
  }, "onWidgetsInitialized");
  dropMenuEventProc = __name((t, r) => {
    if (t.type === WindowEvent.WINDOW_EVENT_SELECTED && this._guildDropMenu != null) {
      this.selectFromDropList(this._guildDropMenu.selection);
      this._selection = this._guildDropMenu.selection;
    }
  }, "dropMenuEventProc");
  selectFromDropList(t) {
    if (t > -1) {
      let r = this._groupMemberships[t];
      if (r != null) {
        this.selectGroup(r);
      }
    }
  }
  createGuildColorsBitmap(t, r) {
    let a = new BitmapData(
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_WIDTH,
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_HEIGHT,
      false,
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_COLOR,
    );
    let s = Math.floor(a.width / 2) + 1;
    let o = new FlashRectangle();
    o.left = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    o.top = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    o.right = s;
    o.bottom = a.height - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    let d = new FlashRectangle();
    d.left = s;
    d.top = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    d.right = a.width - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    d.bottom = a.height - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    a.fillRect(o, t);
    a.fillRect(d, r);
    return a;
  }
  createDropmenuItemWindow(t) {
    let r = this.page?.viewer.catalog;
    let a = this.createGuildColorsBitmap(parseInt(t.primaryColor, 16), parseInt(t.secondaryColor, 16));
    let o = r?.assets.getAssetByName(GuildSelectorCatalogWidget.GUILD_SELECTOR_WIDGET_ITEM)?.content ?? null;
    let d = o != null ? r?.windowManager.buildFromXML(o) : null;
    if (d == null) throw new Error("Guild selector item template is missing.");
    let c = d.findChildByName("guild_colors");
    let f = d.findChildByName("guild_name");
    if (c != null) {
      c.bitmap = a;
    }
    if (f != null) {
      f.caption = t.groupName;
    }
    return d;
  }
  onFindGroups = __name((t) => {
    this.page?.viewer.catalog?.navigator?.performGuildBaseSearch();
  }, "onFindGroups");
  getPreviewerStuffData(t, r, a, s) {
    let o = ["0", t.toString(), s, r, a];
    let d = new StringArrayStuffData();
    d.setArray(o);
    return d;
  }
};
