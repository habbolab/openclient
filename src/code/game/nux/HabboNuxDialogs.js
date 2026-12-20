var HabboNuxDialogs = class extends Component {
  static {
    __name(this, "HabboNuxDialogs");
  }
  _nuxOfferOldUserView = null;
  _nuxGiftSelectionView = null;
  _noobRoomOfferView = null;
  _popupDelayTimer = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    let roomSessionEventCallback = __name((event) => this.onRoomSessionEvent(event), "onRoomSessionEventCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: roomSessionEventCallback },
          { type: RoomSessionEvent.ENDED, callback: roomSessionEventCallback },
        ],
      ),
    ]);
  }
  initComponent() {
    let notCompleteCallback = __name(
      (event) => this.onNewUserExperienceNotCompleteMessage(event),
      "onNewUserExperienceNotCompleteMessageCallback",
    );
    let giftOfferCallback = __name(
      (event) => this.onNewUserExperienceGiftOfferMessage(event),
      "onNewUserExperienceGiftOfferMessageCallback",
    );
    this._connection = this._communicationManager?.connection ?? null;
    if (this._connection != null) {
      this._connection.addMessageEvent(new NewUserExperienceNotCompleteEvent(notCompleteCallback));
      this._connection.addMessageEvent(new NewUserExperienceGiftOfferEvent(giftOfferCallback));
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
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "lobbyoffer":
          if (parts.length > 2 && parts[2] === "show") {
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
  onSendGetGifts(event) {
    this.destroyGiftSelectionView();
    this._connection?.send(new NewUserExperienceGetGiftsMessageComposer(event));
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
  onNeverAgainConfirmClose = __name((alert, event) => {
    alert.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this.destroyNuxOfferView();
      this._connection?.send(
        new SetPhoneNumberVerificationStatusMessageComposer(PhoneNumberCollectStateEnum.NEVER_AGAIN),
      );
    }
  }, "onNeverAgainConfirmClose");
  onNewUserExperienceNotCompleteMessage = __name((message) => {
    this.createNuxOfferView();
  }, "onNewUserExperienceNotCompleteMessage");
  onNewUserExperienceGiftOfferMessage = __name((message) => {
    this.createGiftSelectionView(message.getParser().giftOptions);
  }, "onNewUserExperienceGiftOfferMessage");
  onRoomSessionEvent = __name((event) => {
    if (!(!this.getBoolean("nux.lobbies.enabled") || !this._sessionDataManager?.isRealNoob))
      if (
        event.type === RoomSessionEvent.STARTED &&
        event.session != null &&
        event.session.roomId === this._navigator?.homeRoomId
      ) {
        let delay = this.getInteger("nux.noob.lobby.popup.delay", 70) * 1e3;
        this._popupDelayTimer = new Timer(delay, 1);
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
  createGiftSelectionView(giftOptions) {
    this.destroyGiftSelectionView();
    this._nuxGiftSelectionView = new NuxGiftSelectionView(this, giftOptions);
  }
  destroyGiftSelectionView() {
    this._nuxGiftSelectionView?.dispose();
    this._nuxGiftSelectionView = null;
  }
  createNoobRoomOfferView = __name((event = null) => {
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
