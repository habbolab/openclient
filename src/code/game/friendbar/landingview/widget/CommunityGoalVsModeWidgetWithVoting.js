var CommunityGoalVsModeWidgetWithVoting = class extends CommunityGoalVsModeWidget {
  static {
    __name(this, "CommunityGoalVsModeWidgetWithVoting");
  }
  _voteOneButton = null;
  _voteTwoButton = null;
  constructor(landingView) {
    super(landingView, true);
  }
  initialize() {
    super.initialize();
    this._voteOneButton = this.container?.findChildByName("community_vote_one_button") ?? null;
    this._voteTwoButton = this.container?.findChildByName("community_vote_two_button") ?? null;
    if (this._voteOneButton != null) {
      this._voteOneButton.procedure = this.onVoteOptionOneClick;
    }
    if (this._voteTwoButton != null) {
      this._voteTwoButton.procedure = this.onVoteOptionTwoClick;
    }
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityVoteReceivedEvent((messageEvent) => {
        this.onInfo(messageEvent);
      }),
    );
  }
  refresh() {
    super.refresh();
    if (this.communityProgress != null) {
      let canVote = this.communityProgress.personalContributionScore === 0;
      if (this._voteOneButton != null) {
        this._voteOneButton.visible = canVote;
      }
      if (this._voteTwoButton != null) {
        this._voteTwoButton.visible = canVote;
      }
    }
  }
  onVoteOptionOneClick = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this.hideVoteButtons();
      this._landingView?.communityGoalVote(1);
      this._landingView?.tracking?.trackGoogle("landingView", "click_voteoption_one");
    }
  }, "onVoteOptionOneClick");
  onVoteOptionTwoClick = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this.hideVoteButtons();
      this._landingView?.communityGoalVote(2);
      this._landingView?.tracking?.trackGoogle("landingView", "click_voteoption_two");
    }
  }, "onVoteOptionTwoClick");
  onInfo(communityVoteReceivedEvent) {
    if (communityVoteReceivedEvent.getParser()?.acknowledged) {
      this.hideVoteButtons();
    }
  }
  hideVoteButtons() {
    if (this._voteOneButton != null) {
      this._voteOneButton.visible = false;
    }
    if (this._voteTwoButton != null) {
      this._voteTwoButton.visible = false;
    }
  }
};
