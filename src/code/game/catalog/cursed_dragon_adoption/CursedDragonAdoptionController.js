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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDRoomEngine(), (roomEngine) => {
        this._roomEngine = roomEngine;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
    ]);
  }
  initComponent() {
    this._claimId = this.getProperty("cursed_dragon_adoption.claim_id");
    if (this._claimId == null || this._claimId.length === 0) {
      this._claimId = "cursed_dragon_adoption";
    }
    this._messageEvents = [
      new HasClaimedProductResponseMessageEvent((event) => this.onHasClaimedProductResponse(event)),
      new ClaimProductResultMessageEvent((event) => this.onClaimProductResult(event)),
    ];
    for (let messageEvent of this._messageEvents)
      this._communicationManager.addHabboConnectionMessageEvent(messageEvent);
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "cursed_dragon_adoption/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length >= 2 && parts[1] === "open") {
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
  makeClaim(adoptionType) {
    adoptionType |= 0;
    !(
      !this.canClaim ||
      (adoptionType !== CursedDragonAdoptionController.ADOPT_BLUE &&
        adoptionType !== CursedDragonAdoptionController.ADOPT_PURPLE)
    ) &&
      ((this._claimState = CursedDragonAdoptionController.CLAIM_STATE_CLAIMING),
      this._view.updateClaimState(),
      this.send(new ClaimProductMessageComposer(this._claimId, adoptionType)));
  }
  onHasClaimedProductResponse(hasClaimedProductResponseMessageEvent) {
    let parser = hasClaimedProductResponseMessageEvent.getParser();
    if (!(
      parser.claimId !== this._claimId || this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_FETCHING
    )) {
      this._claimState = parser.hasClaimed
        ? CursedDragonAdoptionController.CLAIM_STATE_CLAIMED
        : CursedDragonAdoptionController.CLAIM_STATE_AVAILABLE;
      this._view.updateClaimState();
    }
  }
  onClaimProductResult(claimProductResultMessageEvent) {
    let parser = claimProductResultMessageEvent.getParser();
    if (!(
      parser.claimId !== this._claimId || this._claimState !== CursedDragonAdoptionController.CLAIM_STATE_CLAIMING
    )) {
      switch (parser.result) {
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
  send(messageComposer) {
    this._communicationManager.connection.send(messageComposer);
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
      for (let messageEvent of this._messageEvents ?? [])
        this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
