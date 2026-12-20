var RewardNotificationController = class RewardNotificationController extends Component {
  static {
    __name(this, "RewardNotificationController");
  }
  static MAX_OPEN_REWARD_NOTIFICATIONS = 10;
  _roomEvents;
  _messageEvents = null;
  _rewardContentsById = null;
  _openRewardViews = null;
  _presetManager = null;
  _previewerDisposed = false;
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [];
    this._messageEvents.push(new WiredTransactionSuccessMessageEvent((event) => this.onTransactionSuccess(event)));
    for (let s of this._messageEvents) this.addMessageEvent(s);
    this._rewardContentsById = new HabboMap();
    this._openRewardViews = [];
    this._presetManager = new UbuntuPresetManager(roomEvents);
  }
  get dependencies() {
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
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((e) => this.roomEventHandler(e), "callback") }],
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "wiredrewards/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2) && t[1] === "open") {
      if (t.length < 3) return;
      this.openRewardView(Number(t[2]));
    }
  }
  onTransactionSuccess = __name((e) => {
    let contents = e.getParser().contents;
    if (!(contents == null || contents.rewardContents == null)) {
      this._rewardContentsById.add(contents.internalId, contents);
      if (contents.openByDefault) {
        this.openRewardView(contents.internalId);
      }
    }
  }, "onTransactionSuccess");
  openRewardView(e) {
    if (this._previewerDisposed) return;
    for (let d of this._openRewardViews)
      if (d.contents != null && d.contents.internalId === e) {
        d.window.activate();
        return;
      }
    for (; this._openRewardViews.length >= RewardNotificationController.MAX_OPEN_REWARD_NOTIFICATIONS;)
      this.closeRewardView(this._openRewardViews[0]);
    let value = this._rewardContentsById.getValue(e);
    let rewardNotificationView = new RewardNotificationView(this, this._presetManager);
    let a = 0;
    let s = 0;
    let o = 0;
    if (this._openRewardViews.length > 0) {
      o =
        (this._openRewardViews[this._openRewardViews.length - 1].viewIndex + 1) %
        RewardNotificationController.MAX_OPEN_REWARD_NOTIFICATIONS;
    }
    if (o > 0) {
      let c = Math.trunc((o + 1) / 2);
      if ((o + 1) % 2 === 0) {
        a = 25 * c;
        s = 25 * c;
      } else {
        a = -25 * c;
        s = -25 * c;
      }
    }
    rewardNotificationView.show(value, a, s, o);
    this._openRewardViews.push(rewardNotificationView);
  }
  closeRewardView(rewardNotificationView) {
    let index = this._openRewardViews.indexOf(rewardNotificationView);
    if (index !== -1) {
      this._openRewardViews.splice(index, 1);
    }
    rewardNotificationView.dispose();
  }
  roomEventHandler = __name((e) => {
    if (e.type === RoomEngineEvent.ROOM_DISPOSED) {
      let openRewardViews = this._openRewardViews;
      this._openRewardViews = [];
      for (let r of openRewardViews) r.dispose();
    }
  }, "roomEventHandler");
  addMessageEvent(messageEvent) {
    this._communicationManager?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      if (this._messageEvents != null) for (let e of this._messageEvents) this.removeMessageEvent(e);
      this._messageEvents = null;
      if (this._openRewardViews != null) for (let e of this._openRewardViews) e.dispose();
      this._openRewardViews = null;
      this._rewardContentsById = null;
      this._communicationManager = null;
      this._windowManager = null;
      this._localizationManager = null;
      this._roomEngine = null;
      this._presetManager = null;
      this._roomEvents = null;
      super.dispose();
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomEngine() {
    return this._roomEngine;
  }
};
