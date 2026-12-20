var BuilderSubscriptionCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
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
    let subscribeButton = this._window?.findChildByName("subscribe_button");
    let subscribeButtonSms = this._window?.findChildByName("subscribe_button_sms");
    let subscribeButtonBig = this._window?.findChildByName("subscribe_button_big");
    let tryButton = this._window?.findChildByName("try_button");
    let catalogNavigator = this._catalog.getCatalogNavigator(CatalogType.BUILDER);
    let property = this._catalog.getProperty("builders_club.try_page");
    let hasTryPage = catalogNavigator?.getOptionalNodeByName(property) != null;
    if (!(subscribeButton == null || subscribeButtonBig == null || tryButton == null || subscribeButtonSms == null)) {
      if (builderSecondsLeft > 0 || !hasTryPage) {
        subscribeButtonBig.visible = true;
        subscribeButton.visible = false;
        tryButton.visible = false;
        subscribeButtonSms.visible = false;
      } else {
        subscribeButtonBig.visible = false;
        subscribeButton.visible = false;
        tryButton.visible = true;
        subscribeButtonSms.visible = false;
      }
      if (this._buyMembershipPageUrl !== "") {
        subscribeButtonSms.visible = true;
        if (!tryButton.visible) {
          subscribeButtonSms.x = tryButton.x;
          subscribeButtonSms.y = tryButton.y;
        }
        if (subscribeButtonBig.visible) {
          subscribeButtonBig.visible = false;
          subscribeButton.visible = false;
        }
      }
    }
  }
  onBuilderSubscriptionUpdated = __name((event) => {
    this.updateSubscriptionInfo();
  }, "onBuilderSubscriptionUpdated");
  windowProcedure = __name((event, targetWindow) => {
    let mouseEvent = event;
    let target = targetWindow;
    if (!(mouseEvent?.type !== WindowMouseEvent.CLICK || target == null))
      switch (target.name) {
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
