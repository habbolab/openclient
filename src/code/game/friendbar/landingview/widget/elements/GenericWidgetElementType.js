var GenericWidgetElementType = class GenericWidgetElementType {
  static {
    __name(this, "GenericWidgetElementType");
  }
  static CAPTION = "caption";
  static TITLE = "title";
  static SUBCAPTION = "subcaption";
  static BODYTEXT = "bodytext";
  static SPACING = "spacing";
  static CATALOGBUTTON = "catalogbutton";
  static PROMOTEDROOMBUTTON = "promotedroombutton";
  static LINK = "link";
  static GOTOROOMBUTTON = "gotoroombutton";
  static REQUESTBADGEBUTTON = "requestbadgebutton";
  static REQUESTBADGEBUTTONSECOND = "requestbadgebuttonsecond";
  static REQUESTBADGEBUTTONTHIRD = "requestbadgebuttonthird";
  static REQUESTBADGEBUTTONFOURTH = "requestbadgebuttonfourth";
  static REQUESTBADGEBUTTONFIFTH = "requestbadgebuttonfifth";
  static CREDITHABBLETBUTTON = "credithabbletbutton";
  static COMMUNITYGOALTIMER = "communitygoaltimer";
  static CUSTOMTIMER = "customtimer";
  static GOTOHOMEROOMBUTTON = "gotohomeroombutton";
  static GOTOCOMPETITIONROOMBUTTON = "gotocompetitionroombutton";
  static REWARDBADGE = "rewardbadge";
  static IMAGE = "image";
  static SUBMITCOMPETITIONROOM = "submitcompetitionroom";
  static CONCURRENTUSERSMETER = "concurrentusersmeter";
  static CONCURRENTUSERSINFO = "concurrentusersinfo";
  static DAILYQUEST = "dailyquest";
  static BUYVIPBUTTON = "buyvipbutton";
  static COMMUNITYGOALSCORE = "communitygoalscore";
  static INTERNAL_LINK_BUTTON = "internallinkbutton";
  static createHandler(elementType) {
    switch (elementType) {
      case GenericWidgetElementType.CAPTION:
      case GenericWidgetElementType.SUBCAPTION:
      case GenericWidgetElementType.BODYTEXT:
        return new TextElementHandler();
      case GenericWidgetElementType.TITLE:
        return new TitleElementHandler();
      case GenericWidgetElementType.SPACING:
        return new SpacingElementHandler();
      case GenericWidgetElementType.CATALOGBUTTON:
        return new CatalogButtonElementHandler();
      case GenericWidgetElementType.PROMOTEDROOMBUTTON:
        return new PromotedRoomButtonElementHandler();
      case GenericWidgetElementType.LINK:
        return new LinkElementHandler();
      case GenericWidgetElementType.GOTOROOMBUTTON:
        return new GoToRoomButtonElementHandler();
      case GenericWidgetElementType.REQUESTBADGEBUTTON:
      case GenericWidgetElementType.REQUESTBADGEBUTTONSECOND:
      case GenericWidgetElementType.REQUESTBADGEBUTTONTHIRD:
      case GenericWidgetElementType.REQUESTBADGEBUTTONFOURTH:
      case GenericWidgetElementType.REQUESTBADGEBUTTONFIFTH:
        return new RequestBadgeButtonElementHandler();
      case GenericWidgetElementType.CREDITHABBLETBUTTON:
        return new CreditsButtonElementHandler();
      case GenericWidgetElementType.COMMUNITYGOALTIMER:
        return new CommunityGoalTimerElementHandler();
      case GenericWidgetElementType.CUSTOMTIMER:
        return new CustomTimerElementHandler();
      case GenericWidgetElementType.GOTOHOMEROOMBUTTON:
        return new GoToHomeRoomButtonElementHandler();
      case GenericWidgetElementType.GOTOCOMPETITIONROOMBUTTON:
        return new GoToCompetitionRoomButtonElementHandler();
      case GenericWidgetElementType.REWARDBADGE:
        return new RewardBadgeElementHandler();
      case GenericWidgetElementType.IMAGE:
        return new ImageElementHandler();
      case GenericWidgetElementType.SUBMITCOMPETITIONROOM:
        return new SubmitCompetitionRoomElementHandler();
      case GenericWidgetElementType.CONCURRENTUSERSMETER:
        return new ConcurrentUsersMeterElementHandler();
      case GenericWidgetElementType.CONCURRENTUSERSINFO:
        return new ConcurrentUsersInfoElementHandler();
      case GenericWidgetElementType.DAILYQUEST:
        return new DailyQuestElementHandler();
      case GenericWidgetElementType.BUYVIPBUTTON:
        return new BuyVipButtonElementHandler();
      case GenericWidgetElementType.COMMUNITYGOALSCORE:
        return new CommunityGoalScoreCounterElementHandler();
      case GenericWidgetElementType.INTERNAL_LINK_BUTTON:
        return new InternalLinkButtonElementHandler();
      default:
        return null;
    }
  }
};
