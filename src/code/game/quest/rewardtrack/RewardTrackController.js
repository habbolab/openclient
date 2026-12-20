var RewardTrackController = class RewardTrackController extends Component {
  constructor(questEngine, r, a = 0, assetLibraryCollection = null) {
    super(r, a, assetLibraryCollection);
    this._questEngine = questEngine;
    this._messageEvents = [
      new RewardTracksMessageEvent((event) => this.onRewardTracks(event)),
      new RewardTrackClaimResultMessageEvent((event) => this.onRewardTrackClaimResult(event)),
      new RewardTrackProgressMessageEvent((event) => this.onRewardTrackProgress(event)),
      new RewardTrackPremiumPurchaseResultMessageEvent((event) => this.onRewardTrackPremiumPurchaseResult(event)),
    ];
    for (let o of this._messageEvents) this.addMessageEvent(o);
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
  linkReceived(t) {
    let r = t.split("/");
    if (r.length >= 3 && r[1] === "open") {
      this.openRewardTrack(r[2]);
    }
  }
  openRewardTrack(t) {
    let trackById = this.getTrackById(t);
    if (trackById === null) return;
    let a = null;
    if (this._activeTrackView !== null && !this._activeTrackView.disposed) {
      a = this._activeTrackView.location;
      this._activeTrackView.hide();
    }
    let s = this._trackViewsById.get(t);
    if (s == null || s.disposed) {
      s = new RewardTrackView(this, trackById);
      this._trackViewsById.set(t, s);
      s.initialize();
      s.center();
    }
    if (a !== null) {
      s.setLocation(a);
    }
    s.show();
    s.activate();
    this._activeTrackView = s;
  }
  claimPrize(t, r) {
    this.send(new ClaimRewardTrackPrizeMessageComposer(t, r));
  }
  purchasePremium(t) {
    this.send(new PurchaseRewardTrackPremiumMessageComposer(t));
  }
  getTaskIconAssetName(rewardTrackTask) {
    let r = "reward_track_tasks_" + rewardTrackTask.track.id + "_" + rewardTrackTask.id;
    return this._windowManager.assets.hasAsset(r)
      ? r
      : "reward_track_tasks_" + rewardTrackTask.actionType.toLowerCase();
  }
  get canCopyDebugIds() {
    return (
      this._questEngine.sessionDataManager.hasSecurity(SecurityLevelEnum.EMPLOYEE) ||
      this._questEngine.sessionDataManager.hasSecurity(SecurityLevelEnum.MODERATOR)
    );
  }
  copyTrackId(t) {
    this.copyDebugIdToClipboard(t, "${reward_track.debug.copy_track_id.success}");
  }
  copyTaskId(t) {
    this.copyDebugIdToClipboard(t, "${reward_track.debug.copy_task_id.success}");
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
    let a = this._activeTrackView !== null && !this._activeTrackView.disposed && this._activeTrackView.isShowing();
    let s = this._tracks.length > 0;
    if (parser.reload || parser.disabled || s) {
      this.disposeCachedViews();
      this.closePremiumPurchaseConfirmation();
    }
    this._tracks = [];
    if (!parser.disabled) for (let o of parser.tracks) this._tracks.push(new RewardTrack(o));
    if (parser.reload && a) {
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
    let s = trackById.getTaskById(parser.taskId);
    let o = s !== null && s.hasProgress;
    let d = s !== null && s.isComplete;
    let c = (parser.points - trackById.points) | 0;
    s = trackById.updateProgress(parser.taskId, parser.progressCount, parser.points);
    this.updateProgressViews(trackById, s, o, d);
    this.broadcastClaimableRewardsCount(false);
    if (s !== null && c > 0) {
      this.showNotification(
        this._localizationManager.getLocalizationWithParams(
          "reward_track.task.notification.completed",
          "",
          "points",
          String(c),
        ),
        this.getTaskIconAssetName(s),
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
    let s = trackById.markPrizeClaimed(parser.rewardId);
    this.updatePrizeClaimViews(trackById, s);
    this.broadcastClaimableRewardsCount();
    this.showClaimSuccessNotification(s);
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
  broadcastClaimableRewardsCount(t = true) {
    let r = 0;
    let habboMap = new HabboMap();
    for (let s of this._tracks) {
      let o = 0;
      for (let d of s.prizes)
        if (d.isClaimable(s)) {
          o++;
        }
      habboMap.add(s.id, o);
      r += o;
    }
    if (!(!t && r === this._lastUnseenRewardsCount)) {
      this._lastUnseenRewardsCount = r;
      this._questEngine.events.dispatchEvent?.(new UnseenRewardTrackRewardsCountUpdateEvent(r, habboMap));
    }
  }
  localizeResult(t, r) {
    let a = t + r;
    return this._localizationManager.getLocalization(a, a);
  }
  showClaimSuccessNotification(rewardTrackPrize) {
    this.showNotification(
      "${reward_track.claim.notification.success}",
      rewardTrackPrize !== null && rewardTrackPrize.premium
        ? RewardTrackController.PREMIUM_CLAIM_NOTIFICATION_ICON
        : RewardTrackController.FREE_CLAIM_NOTIFICATION_ICON,
    );
  }
  showNotification(t, r = null, a = null) {
    if (this._questEngine.notifications !== null)
      if (r === null || !this._windowManager.assets.hasAsset(r))
        this._questEngine.notifications.addItem(t, NotificationType.INFO, null, a);
      else {
        let s = this._windowManager.assets.getAssetByName(r).content.clone();
        this._questEngine.notifications.addItemWithBitmap(t, NotificationType.INFO, s, a);
      }
  }
  copyDebugIdToClipboard(t, r) {
    if (this.canCopyDebugIds) {
      System.setClipboard(t);
      this.showNotification(r);
    }
  }
  updateProgressViews(rewardTrack, rewardTrackTask, a, s) {
    let trackView = this.getTrackView(rewardTrack);
    if (trackView !== null) {
      trackView.taskProgressUpdated(rewardTrackTask, a, s);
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
    let r = this._trackViewsById.get(rewardTrack.id);
    return r != null && !r.disposed && r.track === rewardTrack ? r : null;
  }
  disposeCachedViews() {
    for (let t of this._trackViewsById.values())
      if (t !== null && !t.disposed) {
        t.dispose();
      }
    this._trackViewsById = new Map();
    this._activeTrackView = null;
  }
  update(t) {
    for (let r of this._trackViewsById.values())
      if (r !== null && !r.disposed) {
        r.update(t);
      }
  }
  getTrackById(t) {
    for (let r of this._tracks) if (r.id === t) return r;
    return null;
  }
  isRewardTrackComplete(t) {
    let trackById = this.getTrackById(t);
    return trackById !== null && trackById.complete;
  }
  hasRewardTrack(t) {
    return this.getTrackById(t) !== null;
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
      for (let t of this._messageEvents) this.removeMessageEvent(t);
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
