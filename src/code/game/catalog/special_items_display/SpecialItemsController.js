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
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
    ]);
  }
  initComponent() {
    let e = __name((t) => this.onHasClaimedProductResponse(t), "onHasClaimedProductResponseCallback");
    this.context.addLinkEventTracker(this);
    this._messageEvents = [new HasClaimedProductResponseMessageEvent(e)];
    for (let t of this._messageEvents) this.addMessageEvent(t);
  }
  get linkPattern() {
    return "special_items_display/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2)) {
      this._key = t[1] ?? "";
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
  addMessageEvent(e) {
    this._communication?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communication?.removeHabboConnectionMessageEvent(e);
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
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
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
  onHasClaimedProductResponse(e) {
    let t = e.getParser();
    if (!(t?.claimId !== this._freeClaim || this._claimState !== SpecialItemsController.CLAIM_STATE_FETCHING)) {
      this._claimState = t.hasClaimed
        ? SpecialItemsController.CLAIM_STATE_CLAIMED
        : SpecialItemsController.CLAIM_STATE_BROWSING;
      if (this._view?.isShowing()) {
        this._view.updateClaimState();
      }
    }
  }
  parseSpecialItems() {
    let e = [];
    let r = this.getProperty(`special_items.${this._key}.items`).split(";");
    let a = 0;
    for (let s of r) {
      let o = s.split(",", 3);
      let d = o[0] ?? "";
      let c = o[1] ?? "";
      let f = o[2] ?? "";
      let l = null;
      switch (c) {
        case SpecialItemsController.ITEM_TYPE_FURNI:
          l = new FurniSpecialItem(a, this._key, d, this, f);
          break;
      }
      if (l?.isValid) {
        e.push(l);
        a += 1;
      }
    }
    this._items = e;
    this._freeClaim = this.getProperty(`special_items.${this._key}.free_claim`);
    return e.length > 0;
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
