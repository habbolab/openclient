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
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [];
    this._messageEvents.push(new WiredTransactionSuccessMessageEvent((event) => this.onTransactionSuccess(event)));
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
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
        [
          {
            type: RoomEngineEvent.ROOM_DISPOSED,
            callback: __name((event) => this.roomEventHandler(event), "callback"),
          },
        ],
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "wiredrewards/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2) && parts[1] === "open") {
      if (parts.length < 3) return;
      this.openRewardView(Number(parts[2]));
    }
  }
  onTransactionSuccess = __name((event) => {
    let contents = event.getParser().contents;
    if (!(contents == null || contents.rewardContents == null)) {
      this._rewardContentsById.add(contents.internalId, contents);
      if (contents.openByDefault) {
        this.openRewardView(contents.internalId);
      }
    }
  }, "onTransactionSuccess");
  openRewardView(contentsId) {
    if (this._previewerDisposed) return;
    for (let view of this._openRewardViews)
      if (view.contents != null && view.contents.internalId === contentsId) {
        view.window.activate();
        return;
      }
    for (; this._openRewardViews.length >= RewardNotificationController.MAX_OPEN_REWARD_NOTIFICATIONS;)
      this.closeRewardView(this._openRewardViews[0]);
    let value = this._rewardContentsById.getValue(contentsId);
    let rewardNotificationView = new RewardNotificationView(this, this._presetManager);
    let offsetX = 0;
    let offsetY = 0;
    let viewIndex = 0;
    if (this._openRewardViews.length > 0) {
      viewIndex =
        (this._openRewardViews[this._openRewardViews.length - 1].viewIndex + 1) %
        RewardNotificationController.MAX_OPEN_REWARD_NOTIFICATIONS;
    }
    if (viewIndex > 0) {
      let step = Math.trunc((viewIndex + 1) / 2);
      if ((viewIndex + 1) % 2 === 0) {
        offsetX = 25 * step;
        offsetY = 25 * step;
      } else {
        offsetX = -25 * step;
        offsetY = -25 * step;
      }
    }
    rewardNotificationView.show(value, offsetX, offsetY, viewIndex);
    this._openRewardViews.push(rewardNotificationView);
  }
  closeRewardView(rewardNotificationView) {
    let index = this._openRewardViews.indexOf(rewardNotificationView);
    if (index !== -1) {
      this._openRewardViews.splice(index, 1);
    }
    rewardNotificationView.dispose();
  }
  roomEventHandler = __name((event) => {
    if (event.type === RoomEngineEvent.ROOM_DISPOSED) {
      let openRewardViews = this._openRewardViews;
      this._openRewardViews = [];
      for (let rewardView of openRewardViews) rewardView.dispose();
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
      if (this._messageEvents != null)
        for (let messageEvent of this._messageEvents) this.removeMessageEvent(messageEvent);
      this._messageEvents = null;
      if (this._openRewardViews != null) for (let rewardView of this._openRewardViews) rewardView.dispose();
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
