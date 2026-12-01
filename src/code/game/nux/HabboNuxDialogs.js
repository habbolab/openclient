var HabboNuxDialogs = class extends Component {
  static {
    __name(this, "HabboNuxDialogs");
  }
  _nuxOfferOldUserView = null;
  _nuxGiftSelectionView = null;
  _noobRoomOfferView = null;
  _popupDelayTimer = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    let e = __name((t) => this.onRoomSessionEvent(t), "onRoomSessionEventCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (t) => {
          this._communicationManager = t;
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (t) => {
        this._windowManager = t;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (t) => {
        this._navigator = t;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (t) => {
        this._localizationManager = t;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (t) => {
        this._catalog = t;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (t) => {
        this._sessionDataManager = t;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (t) => {
          this._roomSessionManager = t;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: e },
          { type: RoomSessionEvent.ENDED, callback: e },
        ],
      ),
    ]);
  }
  initComponent() {
    let e = __name(
      (r) => this.onNewUserExperienceNotCompleteMessage(r),
      "onNewUserExperienceNotCompleteMessageCallback",
    );
    let t = __name((r) => this.onNewUserExperienceGiftOfferMessage(r), "onNewUserExperienceGiftOfferMessageCallback");
    this._connection = this._communicationManager?.connection ?? null;
    if (this._connection != null) {
      this._connection.addMessageEvent(new NewUserExperienceNotCompleteEvent(e));
      this._connection.addMessageEvent(new NewUserExperienceGiftOfferEvent(t));
    }
    this.context.addLinkEventTracker(this);
  }
  dispose() {
    this.context.removeLinkEventTracker(this);
    this.destroyGiftSelectionView();
    this.destroyNoobRoomOfferView();
    this.destroyNuxOfferView();
    this._connection = null;
    this._communicationManager = null;
    this._navigator = null;
    this._windowManager = null;
    this._localizationManager = null;
    this._catalog = null;
    this._sessionDataManager = null;
    this._roomSessionManager = null;
    super.dispose();
  }
  get linkPattern() {
    return "nux/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "lobbyoffer":
          if (t.length > 2 && t[2] === "show") {
            this.createNoobRoomOfferView();
          } else {
            this.destroyNoobRoomOfferView();
          }
          break;
      }
  }
  onVerify() {
    this._connection?.send(
      new SetPhoneNumberVerificationStatusMessageComposer(PhoneNumberCollectStateEnum.NON_EXISTING),
    );
  }
  onReject() {
    this._windowManager?.confirm(
      "${phone.number.never.again.confirm.title}",
      "${phone.number.never.again.confirm.text}",
      0,
      this.onNeverAgainConfirmClose,
    );
  }
  onSendGetGifts(e) {
    this.destroyGiftSelectionView();
    this._connection?.send(new NewUserExperienceGetGiftsMessageComposer(e));
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("Window manager is not available.");
    return this._windowManager;
  }
  get localizationManager() {
    if (this._localizationManager == null) throw new Error("Localization manager is not available.");
    return this._localizationManager;
  }
  get sessionDataManager() {
    if (this._sessionDataManager == null) throw new Error("Session data manager is not available.");
    return this._sessionDataManager;
  }
  get catalog() {
    if (this._catalog == null) throw new Error("Catalog is not available.");
    return this._catalog;
  }
  get configuration() {
    return this;
  }
  onNeverAgainConfirmClose = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this.destroyNuxOfferView();
      this._connection?.send(
        new SetPhoneNumberVerificationStatusMessageComposer(PhoneNumberCollectStateEnum.NEVER_AGAIN),
      );
    }
  }, "onNeverAgainConfirmClose");
  onNewUserExperienceNotCompleteMessage = __name((e) => {
    this.createNuxOfferView();
  }, "onNewUserExperienceNotCompleteMessage");
  onNewUserExperienceGiftOfferMessage = __name((e) => {
    this.createGiftSelectionView(e.getParser().giftOptions);
  }, "onNewUserExperienceGiftOfferMessage");
  onRoomSessionEvent = __name((e) => {
    if (!(!this.getBoolean("nux.lobbies.enabled") || !this._sessionDataManager?.isRealNoob))
      if (
        e.type === RoomSessionEvent.STARTED &&
        e.session != null &&
        e.session.roomId === this._navigator?.homeRoomId
      ) {
        let t = this.getInteger("nux.noob.lobby.popup.delay", 70) * 1e3;
        this._popupDelayTimer = new Timer(t, 1);
        this._popupDelayTimer.addEventListener(TimerEvent.TIMER, this.createNoobRoomOfferView);
        this._popupDelayTimer.start();
      } else this.destroyNoobRoomOfferView();
  }, "onRoomSessionEvent");
  createNuxOfferView() {
    this.destroyNuxOfferView();
    this._nuxOfferOldUserView = new NuxOfferOldUserView(this);
  }
  destroyNuxOfferView() {
    this._nuxOfferOldUserView?.dispose();
    this._nuxOfferOldUserView = null;
  }
  createGiftSelectionView(e) {
    this.destroyGiftSelectionView();
    this._nuxGiftSelectionView = new NuxGiftSelectionView(this, e);
  }
  destroyGiftSelectionView() {
    this._nuxGiftSelectionView?.dispose();
    this._nuxGiftSelectionView = null;
  }
  createNoobRoomOfferView = __name((e = null) => {
    if (!(!this.getBoolean("nux.lobbies.enabled") || !this._sessionDataManager?.isRealNoob)) {
      this.destroyNoobRoomOfferView();
      this._noobRoomOfferView = new NuxNoobRoomOfferView(this);
      this._connection?.send(new EventLogMessageComposer("NewNavigator", "nux.offer.lobby", "nux.offer.lobby"));
    }
  }, "createNoobRoomOfferView");
  destroyNoobRoomOfferView() {
    this._popupDelayTimer?.reset();
    this._popupDelayTimer = null;
    this._noobRoomOfferView?.dispose();
    this._noobRoomOfferView = null;
  }
};
