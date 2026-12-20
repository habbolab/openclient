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
  constructor(context, flags, assetLibraryCollection) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(new IIDHabboHelp(), (habboHelp) => {
        this._habboHelp = habboHelp;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (avatarEditor) => {
        this._avatarEditor = avatarEditor;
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
  send(messageComposer) {
    this._communicationManager?.connection.send(messageComposer);
  }
  getXmlWindow(windowName, layer = 1) {
    let content = this.assets.getAssetByName(`${windowName}_xml`)?.content;
    if (content == null) throw new Error(`Failed to build window ${windowName}_xml! Missing asset.`);
    return this._windowManager?.buildFromXML(content, layer) ?? null;
  }
  getModalXmlWindow(windowName) {
    let content = this.assets.getAssetByName(`${windowName}_xml`)?.content;
    if (content == null) throw new Error(`Failed to build window ${windowName}_xml! Missing asset.`);
    return this._windowManager?.buildModalDialogFromXML(content) ?? null;
  }
  testLevelUp(track, talentTrackLevel) {
    this._talentLevelUp?.showWindow(
      track,
      talentTrackLevel.level,
      talentTrackLevel.rewardPerks,
      talentTrackLevel.rewardProducts,
    );
  }
  get linkPattern() {
    return "talent/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "open":
          if (parts.length > 2)
            switch (parts[2]) {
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
