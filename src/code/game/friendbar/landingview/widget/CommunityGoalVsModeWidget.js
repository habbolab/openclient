var CommunityGoalVsModeWidget = class CommunityGoalVsModeWidget extends CommunityGoalWidget {
  static {
    __name(this, "CommunityGoalVsModeWidget");
  }
  static NEEDLE_LEVELS = [-3, -2, -1, 0, 1, 2, 3];
  static NEEDLE_FRAMES = [0, 0, 4.75, 11.5, 16.25, 23, 23];
  constructor(e, t = false) {
    super(e, t);
  }
  initialize() {
    super.initialize();
    let e = this.container?.findChildByName("community_total_status");
    if (e != null) {
      e.visible = false;
    }
  }
  update(e) {
    this.updateMeter(Math.floor(this.getCurrentNeedleFrame()), false);
  }
  getCurrentNeedleFrame() {
    let e = this.communityProgress;
    if (e == null) return 0;
    let t = CommunityGoalVsModeWidget.NEEDLE_LEVELS;
    let r = CommunityGoalVsModeWidget.NEEDLE_FRAMES;
    let a = t[0] ?? 0;
    let s = t[t.length - 1] ?? 0;
    if (e.communityHighestAchievedLevel <= a) return Math.round(r[0] ?? 0);
    if (e.communityHighestAchievedLevel >= s) return Math.round(r[r.length - 1] ?? 0);
    let o = e.scoreRemainingUntilNextLevel < 0 ? -1 : 1;
    let d = e.communityHighestAchievedLevel;
    let c = t.indexOf(d);
    let f = t.indexOf(d + o);
    let l = r[c] ?? 0;
    let b = Math.abs((r[f] ?? l) - l);
    return Math.round(l + (e.percentCompletionTowardsNextLevel / 100) * b * o);
  }
};
