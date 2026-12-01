var CommunityGoalTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CommunityGoalTimerElementHandler");
  }
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
    e.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((s) => {
        this.onCommunityGoalProgress(s);
      }),
    );
  }
  refresh() {
    this.landingView.send(new GetCommunityGoalProgressMessageComposer());
  }
  onCommunityGoalProgress(e) {
    let t = e.getParser()?.data;
    this.setTimer(t?.hasGoalExpired ? 0 : (t?.timeRemainingInSeconds ?? 0));
  }
};
