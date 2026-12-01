var CursedDragonAdoptionController = class CursedDragonAdoptionController extends Component {
  static {
    __name(this, "CursedDragonAdoptionController");
  }
  static ADOPT_BLUE = 0;
  static ADOPT_PURPLE = 1;
  static CLAIM_STATE_UNKNOWN = 0;
  static CLAIM_STATE_FETCHING = 1;
  static CLAIM_STATE_AVAILABLE = 2;
  static CLAIM_STATE_CLAIMING = 3;
  static CLAIM_STATE_CLAIMED = 4;
  static CLAIM_STATE_UNAVAILABLE = 5;
  _view = null;
  _claimState = CursedDragonAdoptionController.CLAIM_STATE_UNKNOWN;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDRoomEngine(), (e) => {
        this._roomEngine = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
    ]);
  }
  initComponent() {
    this._claimId = this.getProperty("cursed_dragon_adoption.claim_id");
    if (this._claimId == null || this._claimId.length === 0) {
      this._claimId = "cursed_dragon_adoption";
    }
    this._messageEvents = [
      new HasClaimedProductResponseMessageEvent((e) => this.onHasClaimedProductResponse(e)),
      new ClaimProductResultMessageEvent((e) => this.onClaimProductResult(e)),
    ];
    for (let e of this._messageEvents) this._communicationManager.addHabboConnectionMessageEvent(e);
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "cursed_dragon_adoption/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (t.length >= 2 && t[1] === "open") {
      this.open();
    }
  }
  open() {
    if (this._view === null) {
      this._view = new CursedDragonAdoptionView(this, this._windowManager);
    }
    if (
      this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_FETCHING &&
      this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_CLAIMING &&
      this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_CLAIMED
    ) {
      this._claimState = CursedDragonAdoptionController.CLAIM_STATE_FETCHING;
      this.send(new HasClaimedProductMessageComposer(this._claimId));
    }
    this._view.updateClaimState();
    this._view.show();
  }
  makeClaim(e) {
    e |= 0;
    !(
      !this.canClaim ||
      (e !== CursedDragonAdoptionController.ADOPT_BLUE && e !== CursedDragonAdoptionController.ADOPT_PURPLE)
    ) &&
      ((this._claimState = CursedDragonAdoptionController.CLAIM_STATE_CLAIMING),
      this._view.updateClaimState(),
      this.send(new ClaimProductMessageComposer(this._claimId, e)));
  }
  onHasClaimedProductResponse(e) {
    let t = e.getParser();
    if (!(t.claimId !== this._claimId || this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_FETCHING)) {
      this._claimState = t.hasClaimed
        ? CursedDragonAdoptionController.CLAIM_STATE_CLAIMED
        : CursedDragonAdoptionController.CLAIM_STATE_AVAILABLE;
      this._view.updateClaimState();
    }
  }
  onClaimProductResult(e) {
    let t = e.getParser();
    if (!(t.claimId !== this._claimId || this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_CLAIMING)) {
      switch (t.result) {
        case 0:
        case 1:
          this._claimState = CursedDragonAdoptionController.CLAIM_STATE_CLAIMED;
          break;
        case 2:
        case 3:
          this._claimState = CursedDragonAdoptionController.CLAIM_STATE_UNAVAILABLE;
          break;
        default:
          this._claimState = CursedDragonAdoptionController.CLAIM_STATE_AVAILABLE;
          break;
      }
      this._view.updateClaimState();
    }
  }
  send(e) {
    this._communicationManager.connection.send(e);
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get claimState() {
    return this._claimState;
  }
  get canClaim() {
    return this._claimState === CursedDragonAdoptionController.CLAIM_STATE_AVAILABLE;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      for (let e of this._messageEvents ?? []) this._communicationManager.removeHabboConnectionMessageEvent(e);
      this._messageEvents = null;
      if (this._view !== null) {
        this._view.dispose();
        this._view = null;
      }
      this._communicationManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._localizationManager = null;
      super.dispose();
    }
  }
};
