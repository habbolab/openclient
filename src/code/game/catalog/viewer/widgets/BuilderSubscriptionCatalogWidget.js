var BuilderSubscriptionCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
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
    let t = this._catalog.builderSecondsLeft;
    let r = this._window?.findChildByName("subscribe_button");
    let a = this._window?.findChildByName("subscribe_button_sms");
    let s = this._window?.findChildByName("subscribe_button_big");
    let o = this._window?.findChildByName("try_button");
    let d = this._catalog.getCatalogNavigator(CatalogType.BUILDER);
    let c = this._catalog.getProperty("builders_club.try_page");
    let f = d?.getOptionalNodeByName(c) != null;
    if (!(r == null || s == null || o == null || a == null)) {
      if (t > 0 || !f) {
        s.visible = true;
        r.visible = false;
        o.visible = false;
        a.visible = false;
      } else {
        s.visible = false;
        r.visible = false;
        o.visible = true;
        a.visible = false;
      }
      if (this._buyMembershipPageUrl !== "") {
        a.visible = true;
        if (!o.visible) {
          a.x = o.x;
          a.y = o.y;
        }
        if (s.visible) {
          s.visible = false;
          r.visible = false;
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
