var CommunityGoalVsModeWidget = class CommunityGoalVsModeWidget extends CommunityGoalWidget {
  static {
    __name(this, "CommunityGoalVsModeWidget");
  }
  static NEEDLE_LEVELS = [-3, -2, -1, 0, 1, 2, 3];
  static NEEDLE_FRAMES = [0, 0, 4.75, 11.5, 16.25, 23, 23];
  constructor(landingView, t = false) {
    super(landingView, t);
  }
  initialize() {
    super.initialize();
    let childByName = this.container?.findChildByName("community_total_status");
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  update(e) {
    this.updateMeter(Math.floor(this.getCurrentNeedleFrame()), false);
  }
  getCurrentNeedleFrame() {
    let communityProgress = this.communityProgress;
    if (communityProgress == null) return 0;
    let NEEDLE_LEVELS = CommunityGoalVsModeWidget.NEEDLE_LEVELS;
    let NEEDLE_FRAMES = CommunityGoalVsModeWidget.NEEDLE_FRAMES;
    let a = NEEDLE_LEVELS[0] ?? 0;
    let s = NEEDLE_LEVELS[NEEDLE_LEVELS.length - 1] ?? 0;
    if (communityProgress.communityHighestAchievedLevel <= a) return Math.round(NEEDLE_FRAMES[0] ?? 0);
    if (communityProgress.communityHighestAchievedLevel >= s)
      return Math.round(NEEDLE_FRAMES[NEEDLE_FRAMES.length - 1] ?? 0);
    let o = communityProgress.scoreRemainingUntilNextLevel < 0 ? -1 : 1;
    let communityHighestAchievedLevel = communityProgress.communityHighestAchievedLevel;
    let index = NEEDLE_LEVELS.indexOf(communityHighestAchievedLevel);
    let index2 = NEEDLE_LEVELS.indexOf(communityHighestAchievedLevel + o);
    let l = NEEDLE_FRAMES[index] ?? 0;
    let b = Math.abs((NEEDLE_FRAMES[index2] ?? l) - l);
    return Math.round(l + (communityProgress.percentCompletionTowardsNextLevel / 100) * b * o);
  }
};
