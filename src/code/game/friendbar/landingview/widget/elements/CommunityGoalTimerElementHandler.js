var CommunityGoalTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CommunityGoalTimerElementHandler");
  }
  initialize(landingView, windowModel, params, genericWidget) {
    super.initialize(landingView, windowModel, params, genericWidget);
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((event) => {
        this.onCommunityGoalProgress(event);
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
