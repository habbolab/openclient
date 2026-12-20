var SpecialItemsController = class SpecialItemsController extends Component {
  static {
    __name(this, "SpecialItemsController");
  }
  static ITEM_TYPE_FURNI = "furni";
  static CLAIM_STATE_NOT_APPLICABLE = 0;
  static CLAIM_STATE_FETCHING = 1;
  static CLAIM_STATE_BROWSING = 2;
  static CLAIM_STATE_CLAIMABLE = 3;
  static CLAIM_STATE_CLAIMED = 4;
  _key = "";
  _items = [];
  _freeClaim = "";
  _claimState = SpecialItemsController.CLAIM_STATE_NOT_APPLICABLE;
  _view = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
    ]);
  }
  initComponent() {
    let responseCallback = __name(
      (event) => this.onHasClaimedProductResponse(event),
      "onHasClaimedProductResponseCallback",
    );
    this.context.addLinkEventTracker(this);
    this._messageEvents = [new HasClaimedProductResponseMessageEvent(responseCallback)];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  get linkPattern() {
    return "special_items_display/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      this._key = parts[1] ?? "";
      this.initialize();
    }
  }
  initialize() {
    if (this.parseSpecialItems()) {
      if (this._freeClaim.length > 0) {
        this._claimState = SpecialItemsController.CLAIM_STATE_FETCHING;
        this._communication?.connection?.send(new HasClaimedProductMessageComposer(this._freeClaim));
      } else {
        this._claimState = SpecialItemsController.CLAIM_STATE_NOT_APPLICABLE;
      }
      this.openView();
    }
  }
  makeClaimable() {
    if (!(this._freeClaim.length === 0 || this._claimState !== SpecialItemsController.CLAIM_STATE_BROWSING)) {
      this._claimState = SpecialItemsController.CLAIM_STATE_CLAIMABLE;
      if (this._view?.isShowing()) {
        this._view.updateClaimState();
      }
    }
  }
  makeClaim() {
    if (this._freeClaim.length !== 0) {
      if (!(
        this._claimState !== SpecialItemsController.CLAIM_STATE_CLAIMABLE &&
        this._claimState !== SpecialItemsController.CLAIM_STATE_BROWSING
      )) {
        this._communication?.connection?.send(new ClaimProductMessageComposer(this._freeClaim));
        this._claimState = SpecialItemsController.CLAIM_STATE_CLAIMED;
        if (this._view?.isShowing()) {
          this._view.updateClaimState();
        }
      }
    }
  }
  addMessageEvent(messageEvent) {
    this._communication?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communication?.removeHabboConnectionMessageEvent(messageEvent);
  }
  get catalog() {
    return this._catalog;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get key() {
    return this._key;
  }
  get items() {
    return this._items;
  }
  get claimState() {
    return this._claimState;
  }
  get view() {
    return this._view;
  }
  dispose() {
    if (!this.disposed) {
      this._view?.dispose();
      this._view = null;
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
      this._messageEvents = null;
      this._catalog = null;
      this._sessionDataManager = null;
      this._communication = null;
      this._windowManager = null;
      this._localizationManager = null;
      this._roomEngine = null;
      super.dispose();
    }
  }
  onHasClaimedProductResponse(hasClaimedProductResponseMessageEvent) {
    let parser = hasClaimedProductResponseMessageEvent.getParser();
    if (!(parser?.claimId !== this._freeClaim || this._claimState !== SpecialItemsController.CLAIM_STATE_FETCHING)) {
      this._claimState = parser.hasClaimed
        ? SpecialItemsController.CLAIM_STATE_CLAIMED
        : SpecialItemsController.CLAIM_STATE_BROWSING;
      if (this._view?.isShowing()) {
        this._view.updateClaimState();
      }
    }
  }
  parseSpecialItems() {
    let items = [];
    let itemDefinitions = this.getProperty(`special_items.${this._key}.items`).split(";");
    let itemIndex = 0;
    for (let definition of itemDefinitions) {
      let fields = definition.split(",", 3);
      let itemKey = fields[0] ?? "";
      let itemType = fields[1] ?? "";
      let furniName = fields[2] ?? "";
      let item = null;
      switch (itemType) {
        case SpecialItemsController.ITEM_TYPE_FURNI:
          item = new FurniSpecialItem(itemIndex, this._key, itemKey, this, furniName);
          break;
      }
      if (item?.isValid) {
        items.push(item);
        itemIndex += 1;
      }
    }
    this._items = items;
    this._freeClaim = this.getProperty(`special_items.${this._key}.free_claim`);
    return items.length > 0;
  }
  openView() {
    if (this._view == null) {
      this._view = new SpecialItemsView(this);
    }
    this._view.displayNewData();
    if (!this._view.isShowing()) {
      this._view.show();
    }
  }
};
