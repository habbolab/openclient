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
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._messageEvents = [];
    this._messageEvents.push(new WiredTransactionSuccessMessageEvent((s) => this.onTransactionSuccess(s)));
    for (let s of this._messageEvents) this.addMessageEvent(s);
    this._rewardContentsById = new HabboMap();
    this._openRewardViews = [];
    this._presetManager = new UbuntuPresetManager(e);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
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
    let t = e.getParser().contents;
    if (!(t == null || t.rewardContents == null)) {
      this._rewardContentsById.add(t.internalId, t);
      if (t.openByDefault) {
        this.openRewardView(t.internalId);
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
    let t = this._rewardContentsById.getValue(e);
    let r = new RewardNotificationView(this, this._presetManager);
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
    r.show(t, a, s, o);
    this._openRewardViews.push(r);
  }
  closeRewardView(e) {
    let t = this._openRewardViews.indexOf(e);
    if (t !== -1) {
      this._openRewardViews.splice(t, 1);
    }
    e.dispose();
  }
  roomEventHandler = __name((e) => {
    if (e.type === RoomEngineEvent.ROOM_DISPOSED) {
      let t = this._openRewardViews;
      this._openRewardViews = [];
      for (let r of t) r.dispose();
    }
  }, "roomEventHandler");
  addMessageEvent(e) {
    this._communicationManager?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communicationManager?.removeHabboConnectionMessageEvent(e);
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
