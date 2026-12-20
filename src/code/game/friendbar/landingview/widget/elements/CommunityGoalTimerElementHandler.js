var CommunityGoalTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CommunityGoalTimerElementHandler");
  }
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((s) => {
        this.onCommunityGoalProgress(s);
      }),
    );
  }
  refresh() {
    this.landingView.send(new GetCommunityGoalProgressMessageComposer());
  }
  onCommunityGoalProgress(communityGoalProgressMessageEvent) {
    let data = communityGoalProgressMessageEvent.getParser()?.data;
    this.setTimer(data?.hasGoalExpired ? 0 : (data?.timeRemainingInSeconds ?? 0));
  }
};
