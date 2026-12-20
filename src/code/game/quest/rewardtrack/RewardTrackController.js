var RewardTrackController = class RewardTrackController extends Component {
  constructor(questEngine, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._questEngine = questEngine;
    this._messageEvents = [
      new RewardTracksMessageEvent((event) => this.onRewardTracks(event)),
      new RewardTrackClaimResultMessageEvent((event) => this.onRewardTrackClaimResult(event)),
      new RewardTrackProgressMessageEvent((event) => this.onRewardTrackProgress(event)),
      new RewardTrackPremiumPurchaseResultMessageEvent((event) => this.onRewardTrackPremiumPurchaseResult(event)),
    ];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  static {
    __name(this, "RewardTrackController");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static FREE_CLAIM_NOTIFICATION_ICON = "reward_track_free_track";
  static PREMIUM_CLAIM_NOTIFICATION_ICON = "reward_track_premium_track";
  _tracks = [];
  _trackViewsById = new Map();
  _activeTrackView = null;
  _premiumPurchaseConfirmationView = null;
  _messageEvents;
  _lastUnseenRewardsCount = -1;
  _previewerDisposed = false;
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
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker?.(this);
  }
  get linkPattern() {
    return "reward_track/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length >= 3 && parts[1] === "open") {
      this.openRewardTrack(parts[2]);
    }
  }
  openRewardTrack(trackId) {
    let trackById = this.getTrackById(trackId);
    if (trackById === null) return;
    let previousLocation = null;
    if (this._activeTrackView !== null && !this._activeTrackView.disposed) {
      previousLocation = this._activeTrackView.location;
      this._activeTrackView.hide();
    }
    let trackView = this._trackViewsById.get(trackId);
    if (trackView == null || trackView.disposed) {
      trackView = new RewardTrackView(this, trackById);
      this._trackViewsById.set(trackId, trackView);
      trackView.initialize();
      trackView.center();
    }
    if (previousLocation !== null) {
      trackView.setLocation(previousLocation);
    }
    trackView.show();
    trackView.activate();
    this._activeTrackView = trackView;
  }
  claimPrize(trackId, rewardId) {
    this.send(new ClaimRewardTrackPrizeMessageComposer(trackId, rewardId));
  }
  purchasePremium(trackId) {
    this.send(new PurchaseRewardTrackPremiumMessageComposer(trackId));
  }
  getTaskIconAssetName(rewardTrackTask) {
    let assetName = "reward_track_tasks_" + rewardTrackTask.track.id + "_" + rewardTrackTask.id;
    return this._windowManager.assets.hasAsset(assetName)
      ? assetName
      : "reward_track_tasks_" + rewardTrackTask.actionType.toLowerCase();
  }
  get canCopyDebugIds() {
    return (
      this._questEngine.sessionDataManager.hasSecurity(SecurityLevelEnum.EMPLOYEE) ||
      this._questEngine.sessionDataManager.hasSecurity(SecurityLevelEnum.MODERATOR)
    );
  }
  copyTrackId(trackId) {
    this.copyDebugIdToClipboard(trackId, "${reward_track.debug.copy_track_id.success}");
  }
  copyTaskId(taskId) {
    this.copyDebugIdToClipboard(taskId, "${reward_track.debug.copy_task_id.success}");
  }
  openPremiumPurchaseConfirmation(rewardTrack) {
    this.closePremiumPurchaseConfirmation();
    this._premiumPurchaseConfirmationView = new RewardTrackPremiumPurchaseConfirmationView(this, rewardTrack);
    this._premiumPurchaseConfirmationView.show();
  }
  closePremiumPurchaseConfirmation() {
    if (this._premiumPurchaseConfirmationView !== null) {
      this._premiumPurchaseConfirmationView.dispose();
      this._premiumPurchaseConfirmationView = null;
    }
  }
  onRewardTracks(rewardTracksMessageEvent) {
    let parser = rewardTracksMessageEvent.getParser();
    let wasShowing =
      this._activeTrackView !== null && !this._activeTrackView.disposed && this._activeTrackView.isShowing();
    let hadTracks = this._tracks.length > 0;
    if (parser.reload || parser.disabled || hadTracks) {
      this.disposeCachedViews();
      this.closePremiumPurchaseConfirmation();
    }
    this._tracks = [];
    if (!parser.disabled) for (let trackData of parser.tracks) this._tracks.push(new RewardTrack(trackData));
    if (parser.reload && wasShowing) {
      this._windowManager.alert(
        this._localizationManager.getLocalization("reward_track.reload.title", "reward_track.reload.title"),
        this._localizationManager.getLocalization("reward_track.reload.desc", "reward_track.reload.desc"),
        0,
        null,
      );
    }
    this.broadcastClaimableRewardsCount();
  }
  onRewardTrackProgress(rewardTrackProgressMessageEvent) {
    let parser = rewardTrackProgressMessageEvent.getParser();
    let trackById = this.getTrackById(parser.trackId);
    if (trackById === null) return;
    let task = trackById.getTaskById(parser.taskId);
    let hadProgress = task !== null && task.hasProgress;
    let wasComplete = task !== null && task.isComplete;
    let pointsGained = (parser.points - trackById.points) | 0;
    task = trackById.updateProgress(parser.taskId, parser.progressCount, parser.points);
    this.updateProgressViews(trackById, task, hadProgress, wasComplete);
    this.broadcastClaimableRewardsCount(false);
    if (task !== null && pointsGained > 0) {
      this.showNotification(
        this._localizationManager.getLocalizationWithParams(
          "reward_track.task.notification.completed",
          "",
          "points",
          String(pointsGained),
        ),
        this.getTaskIconAssetName(task),
        "reward_track/open/" + trackById.id,
      );
    }
  }
  onRewardTrackClaimResult(rewardTrackClaimResultMessageEvent) {
    let parser = rewardTrackClaimResultMessageEvent.getParser();
    if (parser.resultCode !== RewardTrackClaimResultMessageParser.SUCCESS) {
      this.showNotification(this.localizeResult("reward_track.claim.notification.fail.", parser.resultCode));
      return;
    }
    let trackById = this.getTrackById(parser.trackId);
    if (trackById === null) return;
    let prize = trackById.markPrizeClaimed(parser.rewardId);
    this.updatePrizeClaimViews(trackById, prize);
    this.broadcastClaimableRewardsCount();
    this.showClaimSuccessNotification(prize);
  }
  onRewardTrackPremiumPurchaseResult(rewardTrackPremiumPurchaseResultMessageEvent) {
    let parser = rewardTrackPremiumPurchaseResultMessageEvent.getParser();
    if (parser.resultCode !== RewardTrackPremiumPurchaseResultMessageParser.SUCCESS) {
      this.showNotification(this.localizeResult("reward_track.premium.notification.fail.", parser.resultCode));
      if (this._premiumPurchaseConfirmationView !== null && !this._premiumPurchaseConfirmationView.disposed) {
        this._premiumPurchaseConfirmationView.purchaseFailed();
      }
      return;
    }
    let trackById = this.getTrackById(parser.trackId);
    if (trackById === null) {
      this.closePremiumPurchaseConfirmation();
      return;
    }
    trackById.markPremiumPurchased(parser.points);
    this.updatePremiumPurchaseViews(trackById);
    this.broadcastClaimableRewardsCount();
    this.closePremiumPurchaseConfirmation();
    this.showNotification("${reward_track.premium.notification.success}");
  }
  broadcastClaimableRewardsCount(force = true) {
    let total = 0;
    let habboMap = new HabboMap();
    for (let track of this._tracks) {
      let trackCount = 0;
      for (let prize of track.prizes)
        if (prize.isClaimable(track)) {
          trackCount++;
        }
      habboMap.add(track.id, trackCount);
      total += trackCount;
    }
    if (!(!force && total === this._lastUnseenRewardsCount)) {
      this._lastUnseenRewardsCount = total;
      this._questEngine.events.dispatchEvent?.(new UnseenRewardTrackRewardsCountUpdateEvent(total, habboMap));
    }
  }
  localizeResult(keyPrefix, resultCode) {
    let key = keyPrefix + resultCode;
    return this._localizationManager.getLocalization(key, key);
  }
  showClaimSuccessNotification(rewardTrackPrize) {
    this.showNotification(
      "${reward_track.claim.notification.success}",
      rewardTrackPrize !== null && rewardTrackPrize.premium
        ? RewardTrackController.PREMIUM_CLAIM_NOTIFICATION_ICON
        : RewardTrackController.FREE_CLAIM_NOTIFICATION_ICON,
    );
  }
  showNotification(message, iconAssetName = null, linkUrl = null) {
    if (this._questEngine.notifications !== null)
      if (iconAssetName === null || !this._windowManager.assets.hasAsset(iconAssetName))
        this._questEngine.notifications.addItem(message, NotificationType.INFO, null, linkUrl);
      else {
        let icon = this._windowManager.assets.getAssetByName(iconAssetName).content.clone();
        this._questEngine.notifications.addItemWithBitmap(message, NotificationType.INFO, icon, linkUrl);
      }
  }
  copyDebugIdToClipboard(id, message) {
    if (this.canCopyDebugIds) {
      System.setClipboard(id);
      this.showNotification(message);
    }
  }
  updateProgressViews(rewardTrack, rewardTrackTask, hadProgress, wasComplete) {
    let trackView = this.getTrackView(rewardTrack);
    if (trackView !== null) {
      trackView.taskProgressUpdated(rewardTrackTask, hadProgress, wasComplete);
    }
  }
  updatePrizeClaimViews(rewardTrack, rewardTrackPrize) {
    let trackView = this.getTrackView(rewardTrack);
    if (trackView !== null) {
      trackView.prizeClaimed(rewardTrackPrize);
    }
  }
  updatePremiumPurchaseViews(rewardTrack) {
    let trackView = this.getTrackView(rewardTrack);
    if (trackView !== null) {
      trackView.premiumPurchased();
    }
  }
  getTrackView(rewardTrack) {
    let trackView = this._trackViewsById.get(rewardTrack.id);
    return trackView != null && !trackView.disposed && trackView.track === rewardTrack ? trackView : null;
  }
  disposeCachedViews() {
    for (let trackView of this._trackViewsById.values())
      if (trackView !== null && !trackView.disposed) {
        trackView.dispose();
      }
    this._trackViewsById = new Map();
    this._activeTrackView = null;
  }
  update(delta) {
    for (let trackView of this._trackViewsById.values())
      if (trackView !== null && !trackView.disposed) {
        trackView.update(delta);
      }
  }
  getTrackById(trackId) {
    for (let track of this._tracks) if (track.id === trackId) return track;
    return null;
  }
  isRewardTrackComplete(trackId) {
    let trackById = this.getTrackById(trackId);
    return trackById !== null && trackById.complete;
  }
  hasRewardTrack(trackId) {
    return this.getTrackById(trackId) !== null;
  }
  send(messageComposer) {
    this._communicationManager.connection.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager) {
      this._communicationManager.addHabboConnectionMessageEvent(messageEvent);
    }
  }
  removeMessageEvent(messageEvent) {
    if (this._communicationManager) {
      this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      this.context.removeLinkEventTracker?.(this);
      this.closePremiumPurchaseConfirmation();
      this.disposeCachedViews();
      for (let messageEvent of this._messageEvents) this.removeMessageEvent(messageEvent);
      this._messageEvents = null;
      this._tracks = null;
      this._communicationManager = null;
      this._windowManager = null;
      this._localizationManager = null;
      this._questEngine = null;
      super.dispose();
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get tracks() {
    return this._tracks;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get questEngine() {
    return this._questEngine;
  }
};
