var ProgMenuController = class ProgMenuController extends AbstractSubMenuController {
  static {
    __name(this, "ProgMenuController");
  }
  static REWARD_TRACK_ITEM_PREFIX = "rewardtrack_";
  _introductionTemplate;
  _rewardTrackItems = [];
  _rewardTrackUnseenCounts = new HabboMap();
  _messageEvents;
  constructor(e, t) {
    super(e, t, "prog_menu_view_xml", HabboToolbarIconEnum.PROGRESSION);
    this._introductionTemplate = this.window.findChildByName("introduction").clone();
    this._messageEvents = [new RewardTracksMessageEvent((r) => this.onRewardTracks(r))];
    for (let r of this._messageEvents) e.communicationManager.addHabboConnectionMessageEvent(r);
    if (e.getBoolean("toolbar.hide.quests")) {
      this.setQuestsVisibility(false);
    }
    if (!e.getBoolean("dailytasks.enabled")) {
      this.setDailyTasksVisibility(false);
    }
  }
  set unseenAchievementsCount(e) {
    this.setUnseenItemCount("achievements", e);
  }
  set unseenRewardTrackRewardsCounts(e) {
    this._rewardTrackUnseenCounts = e;
    this.refreshRewardTrackUnseenCounts();
  }
  set unseenDailyTaskCount(e) {
    this.setUnseenItemCount("dailytasks", e);
  }
  onSubMenuItemClick(e) {
    if (e.indexOf(ProgMenuController.REWARD_TRACK_ITEM_PREFIX) === 0) {
      this.toolbar.context.createLinkEvent(
        "reward_track/open/" + e.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length),
      );
      return;
    }
    switch (e) {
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
  onRewardTracks(e) {
    let t = e.getParser();
    let r = [];
    if (!t.disabled)
      for (let a of t.tracks)
        if (a.id !== "introduction") {
          r.push(a.id);
        }
    for (let a = this._rewardTrackItems.length - 1; a >= 0; a--) {
      let s = this._rewardTrackItems[a];
      if (r.indexOf(s.name.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length)) === -1) {
        this.unseenItemCounters.remove(s.name);
        s.dispose();
        this._rewardTrackItems.splice(a, 1);
      }
    }
    for (let a of r) {
      let s = ProgMenuController.REWARD_TRACK_ITEM_PREFIX + a;
      if (this.menuItems.getChildByName(s) === null) {
        let o = this._introductionTemplate.clone();
        o.name = s;
        o.findChildByName("introduction_icon_color").name = s + "_icon_color";
        o.findChildByName("introduction_icon_grey").name = s + "_icon_grey";
        o.findChildByName("field_text").text = "${widget.progmenu.rewardtrack." + a + "}";
        this.menuItems.addChildAt(o, this.menuItems.numChildren - 1);
        this._rewardTrackItems.push(o);
      }
    }
    this.refreshRewardTrackUnseenCounts();
    this.reposition();
  }
  refreshRewardTrackUnseenCounts() {
    this.setUnseenItemCount("introduction", Number(this._rewardTrackUnseenCounts.getValue("introduction")) | 0);
    for (let e of this._rewardTrackItems) {
      let t = e.name.substr(ProgMenuController.REWARD_TRACK_ITEM_PREFIX.length);
      this.setUnseenItemCount(e.name, Number(this._rewardTrackUnseenCounts.getValue(t)) | 0);
    }
  }
  dispose() {
    if (!this.disposed) {
      for (let e of this._messageEvents) this.toolbar.communicationManager.removeHabboConnectionMessageEvent(e);
      this._messageEvents = null;
      for (let e of this._rewardTrackItems) {
        this.unseenItemCounters.remove(e.name);
        e.dispose();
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
  setQuestsVisibility(e) {
    let t = this.window.findChildByName("quests");
    if (t != null) {
      t.visible = e;
    }
  }
  setDailyTasksVisibility(e) {
    let t = this.window.findChildByName("dailytasks");
    if (t != null) {
      t.visible = e;
    }
  }
};
