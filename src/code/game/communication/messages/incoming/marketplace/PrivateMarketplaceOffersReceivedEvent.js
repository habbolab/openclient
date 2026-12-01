var PrivateMarketplaceOffersReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PrivateMarketplaceOffersReceivedEvent");
  }
  constructor(e) {
    super(e, PrivateMarketplaceOffersParser);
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
  constructor(e) {
    super(e, PrivateMarketplaceBuyOfferResultParser);
  }
};
var PrivateMarketplaceCancelOffersResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PrivateMarketplaceCancelOffersResultEvent");
  }
  constructor(e) {
    super(e, PrivateMarketplaceCancelOffersResultParser);
  }
};
