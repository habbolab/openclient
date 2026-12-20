var PrivateMarketplaceOffersReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PrivateMarketplaceOffersReceivedEvent");
  }
  constructor(callback) {
    super(callback, PrivateMarketplaceOffersParser);
  }
};
var PrivateMarketplaceOffersSentEvent = class extends PrivateMarketplaceOffersReceivedEvent {
  static {
    __name(this, "PrivateMarketplaceOffersSentEvent");
  }
};
var PrivateMarketplaceBuyOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PrivateMarketplaceBuyOfferResultEvent");
  }
  constructor(callback) {
    super(callback, PrivateMarketplaceBuyOfferResultParser);
  }
};
var PrivateMarketplaceCancelOffersResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PrivateMarketplaceCancelOffersResultEvent");
  }
  constructor(callback) {
    super(callback, PrivateMarketplaceCancelOffersResultParser);
  }
};
