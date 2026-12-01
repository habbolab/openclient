var HabboTalent = class extends AbstractView {
  static {
    __name(this, "HabboTalent");
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get sessionManager() {
    return this._sessionDataManager;
  }
  get tracking() {
    return this._tracking;
  }
  get windowManager() {
    return this._windowManager;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get navigator() {
    return this._navigator;
  }
  get toolbar() {
    return this._toolbar;
  }
  get avatarEditor() {
    return this._avatarEditor;
  }
  get habboTalentEnabled() {
    return this.getBoolean("talent.track.enabled");
  }
  get citizenshipEnabled() {
    return this.getBoolean("talent.track.citizenship.enabled");
  }
  get newUserTourEnabled() {
    return this.getBoolean("guide.help.new.user.tour.enabled");
  }
  get newIdentity() {
    return this.getInteger("new.identity", 0) > 0;
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(new IIDHabboHelp(), (e) => {
        this._habboHelp = e;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (e) => {
        this._navigator = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolbar = e;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (e) => {
        this._avatarEditor = e;
      }),
    ]);
  }
  dispose() {
    if (!this.disposed) {
      this._talentLevelUp?.dispose();
      this._talentLevelUp = null;
      this._talentTrack?.dispose();
      this._talentTrack = null;
      this._talentPromo?.dispose();
      this._talentPromo = null;
      this._citizenshipPopup?.dispose();
      this._citizenshipPopup = null;
      this.context.removeLinkEventTracker(this);
    }
    super.dispose();
  }
  initComponent() {
    if (this.habboTalentEnabled) {
      this._talentTrack = new TalentTrackController(this);
      this._talentLevelUp = new TalentLevelUpController(this);
      this._talentPromo = new TalentPromoCtrl(this);
      if (this.citizenshipEnabled) {
        this._citizenshipPopup = new CitizenshipPopupController(this);
      }
      this.context.addLinkEventTracker(this);
      this._talentTrack.initialize();
      this._talentLevelUp.initialize();
      this._talentPromo.initialize();
    }
  }
  send(e) {
    this._communicationManager?.connection.send(e);
  }
  getXmlWindow(e, t = 1) {
    let r = this.assets.getAssetByName(`${e}_xml`)?.content;
    if (r == null) throw new Error(`Failed to build window ${e}_xml! Missing asset.`);
    return this._windowManager?.buildFromXML(r, t) ?? null;
  }
  getModalXmlWindow(e) {
    let t = this.assets.getAssetByName(`${e}_xml`)?.content;
    if (t == null) throw new Error(`Failed to build window ${e}_xml! Missing asset.`);
    return this._windowManager?.buildModalDialogFromXML(t) ?? null;
  }
  testLevelUp(e, t) {
    this._talentLevelUp?.showWindow(e, t.level, t.rewardPerks, t.rewardProducts);
  }
  get linkPattern() {
    return "talent/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "open":
          if (t.length > 2)
            switch (t[2]) {
              case TalentEnum.CITIZENSHIP:
                this._tracking?.trackTalentTrackOpen(TalentEnum.CITIZENSHIP, "citizenshiplink");
                this.send(new GetTalentTrackMessageComposer(TalentEnum.CITIZENSHIP));
                break;
              case TalentEnum.HELPER:
                this._tracking?.trackTalentTrackOpen(TalentEnum.HELPER, "helperlink");
                this.send(new GetTalentTrackMessageComposer(TalentEnum.HELPER));
                break;
            }
          break;
        default:
      }
  }
};
