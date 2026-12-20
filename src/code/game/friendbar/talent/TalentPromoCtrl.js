var TalentPromoCtrl = class TalentPromoCtrl {
  static {
    __name(this, "TalentPromoCtrl");
  }
  static BG_COLOR_LIGHT = 4286084205;
  static BG_COLOR_DARK = 4283781966;
  _manager;
  _window = null;
  _level = 0;
  _maxLevel = 0;
  _originalHeight = 0;
  constructor(manager) {
    this._manager = manager;
  }
  get disposed() {
    return this._manager == null;
  }
  dispose() {
    if (this.toolbarAttachAllowed()) {
      this._manager?.toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.TALENT_PROMO_EXTENSION_ID);
    }
    this._manager = null;
    this._window?.dispose();
    this._window = null;
  }
  initialize() {
    if (this.enabled) {
      this._manager?.communicationManager?.addHabboConnectionMessageEvent(
        new TalentTrackLevelMessageEvent((e) => {
          this.onTalentTrackLevel(e);
        }),
      );
      this._manager?.communicationManager?.addHabboConnectionMessageEvent(
        new TalentLevelUpMessageEvent((e) => {
          this.onTalentLevelUp(e);
        }),
      );
      this._manager?.communicationManager?.addHabboConnectionMessageEvent(
        new UserObjectEvent((e) => {
          this.onUserObject(e);
        }),
      );
    }
  }
  close() {
    if (this._window != null && this.toolbarAttachAllowed()) {
      this._manager?.toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.TALENT_PROMO_EXTENSION_ID);
    }
  }
  onUserObject(userObjectEvent) {
    if (this.promotedTalentTrack !== "") {
      this._manager?.send(new GetTalentTrackLevelMessageComposer(this.promotedTalentTrack));
    }
  }
  onTalentTrackLevel(talentTrackLevelMessageEvent) {
    let t = ClassUtils.getParserAs(talentTrackLevelMessageEvent, TalentTrackLevelMessageParser);
    if (t != null && t.talentTrackName === this.promotedTalentTrack) {
      this._maxLevel = t.maxLevel;
      this._level = t.level;
      this.refresh();
    }
  }
  onTalentLevelUp(talentLevelUpMessageEvent) {
    let t = ClassUtils.getParserAs(talentLevelUpMessageEvent, TalentLevelUpMessageParser);
    if (t != null && t.talentTrackName === this.promotedTalentTrack) {
      this._level = t.level;
      this.refresh();
    }
  }
  refresh() {
    if (!this.enabled || this.maxLevelReached) {
      this.close();
      return;
    }
    this.prepareWindow();
    this.setText("title");
    if (this._window != null) {
      this._window.x = 0;
      this._window.y = 0;
    }
    if (this.toolbarAttachAllowed() && this._window != null) {
      this._manager?.toolbar?.extensionView?.attachExtension(
        ToolbarDisplayExtensionIds.TALENT_PROMO_EXTENSION_ID,
        this._window,
        ExtensionFixedSlotsEnum.SLOT_CITIZENSHIP_PROMO,
      );
    }
  }
  setText(e) {
    let childByName = this._window?.findChildByName(e + "_txt");
    if (childByName != null) {
      childByName.caption = "${talentpromo." + this.promotedTalentTrack + "." + e + "}";
    }
  }
  prepareWindow() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("track_promo");
      if (this._window != null) {
        this._window.addEventListener(WindowMouseEvent.CLICK, (e) => {
          this.onCheckProgress(e);
        });
        this._window.addEventListener(WindowMouseEvent.OVER, (e) => {
          this.onContainerMouseOver(e);
        });
        this._window.addEventListener(WindowMouseEvent.OUT, (e) => {
          this.onContainerMouseOut(e);
        });
        this._originalHeight = this._window.height;
      }
    }
  }
  onCheckProgress(event) {
    if (event.type === WindowMouseEvent.CLICK && this.enabled) {
      this._manager?.tracking?.trackTalentTrackOpen(this.promotedTalentTrack, "talentpromo");
      this._manager?.send(new GetTalentTrackMessageComposer(this.promotedTalentTrack));
    }
  }
  toolbarAttachAllowed() {
    return this._manager != null && this._manager.toolbar?.extensionView != null && this.enabled;
  }
  get enabled() {
    return this.promotedTalentTrack !== "";
  }
  get promotedTalentTrack() {
    return this._manager?.getProperty("talentpromo.track") ?? "";
  }
  get maxLevelReached() {
    return this._level >= this._maxLevel;
  }
  onContainerMouseOver(windowMouseEvent) {
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = TalentPromoCtrl.BG_COLOR_LIGHT;
    }
  }
  onContainerMouseOut(windowMouseEvent) {
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = TalentPromoCtrl.BG_COLOR_DARK;
    }
  }
};
