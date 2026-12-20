var CommunityGoalVsModeWidget = class CommunityGoalVsModeWidget extends CommunityGoalWidget {
  static {
    __name(this, "CommunityGoalVsModeWidget");
  }
  static NEEDLE_LEVELS = [-3, -2, -1, 0, 1, 2, 3];
  static NEEDLE_FRAMES = [0, 0, 4.75, 11.5, 16.25, 23, 23];
  constructor(landingView, votingMode = false) {
    super(landingView, votingMode);
  }
  initialize() {
    super.initialize();
    let communityTotalStatus = this.container?.findChildByName("community_total_status");
    if (communityTotalStatus != null) {
      communityTotalStatus.visible = false;
    }
  }
  update(elapsedMs) {
    this.updateMeter(Math.floor(this.getCurrentNeedleFrame()), false);
  }
  getCurrentNeedleFrame() {
    let communityProgress = this.communityProgress;
    if (communityProgress == null) return 0;
    let NEEDLE_LEVELS = CommunityGoalVsModeWidget.NEEDLE_LEVELS;
    let NEEDLE_FRAMES = CommunityGoalVsModeWidget.NEEDLE_FRAMES;
    let lowestLevel = NEEDLE_LEVELS[0] ?? 0;
    let highestLevel = NEEDLE_LEVELS[NEEDLE_LEVELS.length - 1] ?? 0;
    if (communityProgress.communityHighestAchievedLevel <= lowestLevel) return Math.round(NEEDLE_FRAMES[0] ?? 0);
    if (communityProgress.communityHighestAchievedLevel >= highestLevel)
      return Math.round(NEEDLE_FRAMES[NEEDLE_FRAMES.length - 1] ?? 0);
    let direction = communityProgress.scoreRemainingUntilNextLevel < 0 ? -1 : 1;
    let communityHighestAchievedLevel = communityProgress.communityHighestAchievedLevel;
    let index = NEEDLE_LEVELS.indexOf(communityHighestAchievedLevel);
    let nextIndex = NEEDLE_LEVELS.indexOf(communityHighestAchievedLevel + direction);
    let baseFrame = NEEDLE_FRAMES[index] ?? 0;
    let frameSpan = Math.abs((NEEDLE_FRAMES[nextIndex] ?? baseFrame) - baseFrame);
    return Math.round(baseFrame + (communityProgress.percentCompletionTowardsNextLevel / 100) * frameSpan * direction);
  }
};
