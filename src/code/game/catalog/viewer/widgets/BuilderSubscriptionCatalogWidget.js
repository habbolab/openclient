var BuilderSubscriptionCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderSubscriptionCatalogWidget");
  }
  _buyMembershipPageUrl = "";
  dispose() {
    this.events?.removeEventListener?.(
      CatalogWidgetEventEnum.BUILDER_SUBSCRIPTION_UPDATED,
      this.onBuilderSubscriptionUpdated,
    );
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init()
      ? ((this._buyMembershipPageUrl = this._catalog.getProperty("builders_club.buy_membership_page")),
        this.updateSubscriptionInfo(),
        (this._window.procedure = this.windowProcedure),
        this.events?.addEventListener?.(
          CatalogWidgetEventEnum.BUILDER_SUBSCRIPTION_UPDATED,
          this.onBuilderSubscriptionUpdated,
        ),
        true)
      : false;
  }
  updateSubscriptionInfo() {
    let builderSecondsLeft = this._catalog.builderSecondsLeft;
    let childByName = this._window?.findChildByName("subscribe_button");
    let childByName2 = this._window?.findChildByName("subscribe_button_sms");
    let childByName3 = this._window?.findChildByName("subscribe_button_big");
    let o = this._window?.findChildByName("try_button");
    let catalogNavigator = this._catalog.getCatalogNavigator(CatalogType.BUILDER);
    let property = this._catalog.getProperty("builders_club.try_page");
    let f = catalogNavigator?.getOptionalNodeByName(property) != null;
    if (!(childByName == null || childByName3 == null || o == null || childByName2 == null)) {
      if (builderSecondsLeft > 0 || !f) {
        childByName3.visible = true;
        childByName.visible = false;
        o.visible = false;
        childByName2.visible = false;
      } else {
        childByName3.visible = false;
        childByName.visible = false;
        o.visible = true;
        childByName2.visible = false;
      }
      if (this._buyMembershipPageUrl !== "") {
        childByName2.visible = true;
        if (!o.visible) {
          childByName2.x = o.x;
          childByName2.y = o.y;
        }
        if (childByName3.visible) {
          childByName3.visible = false;
          childByName.visible = false;
        }
      }
    }
  }
  onBuilderSubscriptionUpdated = __name((t) => {
    this.updateSubscriptionInfo();
  }, "onBuilderSubscriptionUpdated");
  windowProcedure = __name((t, r) => {
    let a = t;
    let s = r;
    if (!(a?.type !== WindowMouseEvent.CLICK || s == null))
      switch (s.name) {
        case "subscribe_button_big":
        case "subscribe_button":
          HabboWebTools.openWebPageAndMinimizeClient(this._catalog.getProperty("web.shop.subscription.relative.url"));
          break;
        case "subscribe_button_sms":
          HabboWebTools.openWebPageAndMinimizeClient(this._buyMembershipPageUrl);
          break;
        case "try_button":
          this._catalog.openCatalogPage(this._catalog.getProperty("builders_club.try_page"), CatalogType.BUILDER);
          break;
        default:
          break;
      }
  }, "windowProcedure");
};
