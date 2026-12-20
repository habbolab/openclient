var MallOfferExternalInterfaceHelper = class MallOfferExternalInterfaceHelper {
  constructor(controller) {
    this._controller = controller;
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(
        MallOfferExternalInterfaceHelper.GET_SHOP_OFFER_RESULT_CALLBACK,
        this.onShopOfferResult,
      );
      ExternalInterface.addCallback(
        MallOfferExternalInterfaceHelper.GET_SHOP_OFFER_FAILED_CALLBACK,
        this.onShopOfferFailed,
      );
      ExternalInterface.call(MallOfferExternalInterfaceHelper.GET_SHOP_OFFER_FUNCTION);
    }
  }
  static {
    __name(this, "MallOfferExternalInterfaceHelper");
  }
  static GET_SHOP_OFFER_FUNCTION = "TargetedWebOffer.checkOffer";
  static GET_SHOP_OFFER_FAILED_CALLBACK = "targetedWebOfferCheckFailed";
  static GET_SHOP_OFFER_RESULT_CALLBACK = "targetedWebOfferCheckResponse";
  dispose() {
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(MallOfferExternalInterfaceHelper.GET_SHOP_OFFER_RESULT_CALLBACK, null);
      ExternalInterface.addCallback(MallOfferExternalInterfaceHelper.GET_SHOP_OFFER_FAILED_CALLBACK, null);
    }
    this._controller = null;
  }
  onShopOfferResult = __name((data) => {
    if (data == null) return;
    let habboMallOffer = new HabboMallOffer(data);
    this._controller?.onHabboMallOffer(habboMallOffer);
  }, "onShopOfferResult");
  onShopOfferFailed = __name(() => {}, "onShopOfferFailed");
};
