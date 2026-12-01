var GetReceivedPrivateMarketplaceOffersMessageComposer = class {
  static {
    __name(this, "GetReceivedPrivateMarketplaceOffersMessageComposer");
  }
  getMessageArray() {
    return [];
  }
  dispose() {}
};
var GetSentPrivateMarketplaceOffersMessageComposer = class extends GetReceivedPrivateMarketplaceOffersMessageComposer {
  static {
    __name(this, "GetSentPrivateMarketplaceOffersMessageComposer");
  }
};
var BuyPrivateMarketplaceOfferMessageComposer = class extends BuyMarketplaceOfferMessageComposer {
  static {
    __name(this, "BuyPrivateMarketplaceOfferMessageComposer");
  }
};
var CancelPrivateMarketplaceOfferMessageComposer = class extends CancelMarketplaceOfferMessageComposer {
  static {
    __name(this, "CancelPrivateMarketplaceOfferMessageComposer");
  }
};
var CancelAllPrivateMarketplaceOffersMessageComposer = class extends CancelAllMarketplaceOffersMessageComposer {
  static {
    __name(this, "CancelAllPrivateMarketplaceOffersMessageComposer");
  }
};
