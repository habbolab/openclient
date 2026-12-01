var RewardTrackController = class RewardTrackController extends Component {
  constructor(t, r, a = 0, s = null) {
    super(r, a, s);
    this._questEngine = t;
    this._messageEvents = [
      new RewardTracksMessageEvent((o) => this.onRewardTracks(o)),
      new RewardTrackClaimResultMessageEvent((o) => this.onRewardTrackClaimResult(o)),
      new RewardTrackProgressMessageEvent((o) => this.onRewardTrackProgress(o)),
      new RewardTrackPremiumPurchaseResultMessageEvent((o) => this.onRewardTrackPremiumPurchaseResult(o)),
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
        (t) => {
          this._communicationManager = t;
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (t) => {
        this._windowManager = t;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (t) => {
        this._localizationManager = t;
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
    let r = this.getTrackById(t);
    if (r === null) return;
    let a = null;
    if (this._activeTrackView !== null && !this._activeTrackView.disposed) {
      a = this._activeTrackView.location;
      this._activeTrackView.hide();
    }
    let s = this._trackViewsById.get(t);
    if (s == null || s.disposed) {
      s = new RewardTrackView(this, r);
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
  getTaskIconAssetName(t) {
    let r = "reward_track_tasks_" + t.track.id + "_" + t.id;
    return this._windowManager.assets.hasAsset(r) ? r : "reward_track_tasks_" + t.actionType.toLowerCase();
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
  openPremiumPurchaseConfirmation(t) {
    this.closePremiumPurchaseConfirmation();
    this._premiumPurchaseConfirmationView = new RewardTrackPremiumPurchaseConfirmationView(this, t);
    this._premiumPurchaseConfirmationView.show();
  }
  closePremiumPurchaseConfirmation() {
    if (this._premiumPurchaseConfirmationView !== null) {
      this._premiumPurchaseConfirmationView.dispose();
      this._premiumPurchaseConfirmationView = null;
    }
  }
  onRewardTracks(t) {
    let r = t.getParser();
    let a = this._activeTrackView !== null && !this._activeTrackView.disposed && this._activeTrackView.isShowing();
    let s = this._tracks.length > 0;
    if (r.reload || r.disabled || s) {
      this.disposeCachedViews();
      this.closePremiumPurchaseConfirmation();
    }
    this._tracks = [];
    if (!r.disabled) for (let o of r.tracks) this._tracks.push(new RewardTrack(o));
    if (r.reload && a) {
      this._windowManager.alert(
        this._localizationManager.getLocalization("reward_track.reload.title", "reward_track.reload.title"),
        this._localizationManager.getLocalization("reward_track.reload.desc", "reward_track.reload.desc"),
        0,
        null,
      );
    }
    this.broadcastClaimableRewardsCount();
  }
  onRewardTrackProgress(t) {
    let r = t.getParser();
    let a = this.getTrackById(r.trackId);
    if (a === null) return;
    let s = a.getTaskById(r.taskId);
    let o = s !== null && s.hasProgress;
    let d = s !== null && s.isComplete;
    let c = (r.points - a.points) | 0;
    s = a.updateProgress(r.taskId, r.progressCount, r.points);
    this.updateProgressViews(a, s, o, d);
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
        "reward_track/open/" + a.id,
      );
    }
  }
  onRewardTrackClaimResult(t) {
    let r = t.getParser();
    if (r.resultCode !== RewardTrackClaimResultMessageParser.SUCCESS) {
      this.showNotification(this.localizeResult("reward_track.claim.notification.fail.", r.resultCode));
      return;
    }
    let a = this.getTrackById(r.trackId);
    if (a === null) return;
    let s = a.markPrizeClaimed(r.rewardId);
    this.updatePrizeClaimViews(a, s);
    this.broadcastClaimableRewardsCount();
    this.showClaimSuccessNotification(s);
  }
  onRewardTrackPremiumPurchaseResult(t) {
    let r = t.getParser();
    if (r.resultCode !== RewardTrackPremiumPurchaseResultMessageParser.SUCCESS) {
      this.showNotification(this.localizeResult("reward_track.premium.notification.fail.", r.resultCode));
      if (this._premiumPurchaseConfirmationView !== null && !this._premiumPurchaseConfirmationView.disposed) {
        this._premiumPurchaseConfirmationView.purchaseFailed();
      }
      return;
    }
    let a = this.getTrackById(r.trackId);
    if (a === null) {
      this.closePremiumPurchaseConfirmation();
      return;
    }
    a.markPremiumPurchased(r.points);
    this.updatePremiumPurchaseViews(a);
    this.broadcastClaimableRewardsCount();
    this.closePremiumPurchaseConfirmation();
    this.showNotification("${reward_track.premium.notification.success}");
  }
  broadcastClaimableRewardsCount(t = true) {
    let r = 0;
    let a = new HabboMap();
    for (let s of this._tracks) {
      let o = 0;
      for (let d of s.prizes)
        if (d.isClaimable(s)) {
          o++;
        }
      a.add(s.id, o);
      r += o;
    }
    if (!(!t && r === this._lastUnseenRewardsCount)) {
      this._lastUnseenRewardsCount = r;
      this._questEngine.events.dispatchEvent?.(new UnseenRewardTrackRewardsCountUpdateEvent(r, a));
    }
  }
  localizeResult(t, r) {
    let a = t + r;
    return this._localizationManager.getLocalization(a, a);
  }
  showClaimSuccessNotification(t) {
    this.showNotification(
      "${reward_track.claim.notification.success}",
      t !== null && t.premium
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
  updateProgressViews(t, r, a, s) {
    let o = this.getTrackView(t);
    if (o !== null) {
      o.taskProgressUpdated(r, a, s);
    }
  }
  updatePrizeClaimViews(t, r) {
    let a = this.getTrackView(t);
    if (a !== null) {
      a.prizeClaimed(r);
    }
  }
  updatePremiumPurchaseViews(t) {
    let r = this.getTrackView(t);
    if (r !== null) {
      r.premiumPurchased();
    }
  }
  getTrackView(t) {
    let r = this._trackViewsById.get(t.id);
    return r != null && !r.disposed && r.track === t ? r : null;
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
    let r = this.getTrackById(t);
    return r !== null && r.complete;
  }
  hasRewardTrack(t) {
    return this.getTrackById(t) !== null;
  }
  send(t) {
    this._communicationManager.connection.send(t);
  }
  addMessageEvent(t) {
    if (this._communicationManager) {
      this._communicationManager.addHabboConnectionMessageEvent(t);
    }
  }
  removeMessageEvent(t) {
    if (this._communicationManager) {
      this._communicationManager.removeHabboConnectionMessageEvent(t);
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
