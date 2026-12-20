var ProgMenuController = class ProgMenuController extends AbstractSubMenuController {
  static {
    __name(this, "ProgMenuController");
  }
  static REWARD_TRACK_ITEM_PREFIX = "rewardtrack_";
  _introductionTemplate;
  _rewardTrackItems = [];
  _rewardTrackUnseenCounts = new HabboMap();
  _messageEvents;
  constructor(toolbar, bottomBarLeft) {
    super(toolbar, bottomBarLeft, "prog_menu_view_xml", HabboToolbarIconEnum.PROGRESSION);
    this._introductionTemplate = this.window.findChildByName("introduction").clone();
    this._messageEvents = [new RewardTracksMessageEvent((event) => this.onRewardTracks(event))];
    for (let messageEvent of this._messageEvents)
      toolbar.communicationManager.addHabboConnectionMessageEvent(messageEvent);
    if (toolbar.getBoolean("toolbar.hide.quests")) {
      this.setQuestsVisibility(false);
    }
    if (!toolbar.getBoolean("dailytasks.enabled")) {
      this.setDailyTasksVisibility(false);
    }
  }
  set unseenAchievementsCount(count) {
    this.setUnseenItemCount("achievements", count);
  }
  set unseenRewardTrackRewardsCounts(rewardTrackUnseenCounts) {
    this._rewardTrackUnseenCounts = rewardTrackUnseenCounts;
    this.refreshRewardTrackUnseenCounts();
  }
  set unseenDailyTaskCount(count) {
    this.setUnseenItemCount("dailytasks", count);
  }
  onSubMenuItemClick(event) {
    if (event.indexOf(ProgMenuController.REWARD_TRACK_ITEM_PREFIX) === 0) {
      this.toolbar.context.createLinkEvent(
        "reward_track/open/" + event.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length),
      );
      return;
    }
    switch (event) {
      case "achievements":
        this.toolbar.questEngine?.showAchievements();
        break;
      case "dailytasks":
        this.toolbar.context.createLinkEvent("dailytasks/open");
        break;
      case "leaderboards":
        this.toolbar.context.createLinkEvent(
          BadgeLeaderboardUtil.getLink(
            BadgeLeaderboardUtil.TOTAL_BADGES,
            BadgeLeaderboardUtil.DEFAULT_RARITY,
            BadgeLeaderboardUtil.DEFAULT_PAGE,
          ),
        );
        break;
      case "introduction":
        this.toolbar.context.createLinkEvent("reward_track/open/introduction");
        break;
      case "quests":
        this.toolbar.questEngine?.showQuests();
        break;
    }
  }
  onRewardTracks(rewardTracksMessageEvent) {
    let parser = rewardTracksMessageEvent.getParser();
    let trackIds = [];
    if (!parser.disabled)
      for (let rewardTrack of parser.tracks)
        if (rewardTrack.id !== "introduction") {
          trackIds.push(rewardTrack.id);
        }
    for (let i = this._rewardTrackItems.length - 1; i >= 0; i--) {
      let trackItem = this._rewardTrackItems[i];
      if (trackIds.indexOf(trackItem.name.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length)) === -1) {
        this.unseenItemCounters.remove(trackItem.name);
        trackItem.dispose();
        this._rewardTrackItems.splice(i, 1);
      }
    }
    for (let trackId of trackIds) {
      let itemName = ProgMenuController.REWARD_TRACK_ITEM_PREFIX + trackId;
      if (this.menuItems.getChildByName(itemName) === null) {
        let trackItem = this._introductionTemplate.clone();
        trackItem.name = itemName;
        trackItem.findChildByName("introduction_icon_color").name = itemName + "_icon_color";
        trackItem.findChildByName("introduction_icon_grey").name = itemName + "_icon_grey";
        trackItem.findChildByName("field_text").text = "${widget.progmenu.rewardtrack." + trackId + "}";
        this.menuItems.addChildAt(trackItem, this.menuItems.numChildren - 1);
        this._rewardTrackItems.push(trackItem);
      }
    }
    this.refreshRewardTrackUnseenCounts();
    this.reposition();
  }
  refreshRewardTrackUnseenCounts() {
    this.setUnseenItemCount("introduction", Number(this._rewardTrackUnseenCounts.getValue("introduction")) | 0);
    for (let rewardTrackItem of this._rewardTrackItems) {
      let trackId = rewardTrackItem.name.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length);
      this.setUnseenItemCount(rewardTrackItem.name, Number(this._rewardTrackUnseenCounts.getValue(trackId)) | 0);
    }
  }
  dispose() {
    if (!this.disposed) {
      for (let messageEvent of this._messageEvents)
        this.toolbar.communicationManager.removeHabboConnectionMessageEvent(messageEvent);
      this._messageEvents = null;
      for (let trackItem of this._rewardTrackItems) {
        this.unseenItemCounters.remove(trackItem.name);
        trackItem.dispose();
      }
      this._rewardTrackItems = null;
      this._rewardTrackUnseenCounts = null;
      this._introductionTemplate.dispose();
      this._introductionTemplate = null;
      super.dispose();
    }
  }
  get menuItems() {
    return this.window.findChildByName("menu_items");
  }
  setQuestsVisibility(visible) {
    let quests = this.window.findChildByName("quests");
    if (quests != null) {
      quests.visible = visible;
    }
  }
  setDailyTasksVisibility(visible) {
    let dailytasks = this.window.findChildByName("dailytasks");
    if (dailytasks != null) {
      dailytasks.visible = visible;
    }
  }
};
