var LandingViewWidgetType = class LandingViewWidgetType {
  static {
    __name(this, "LandingViewWidgetType");
  }
  static AVATARIMAGE = "avatarimage";
  static EXPIRINGCATALOGPAGE = "expiringcatalogpage";
  static EXPIRING_CATALOG_PAGE_SMALL = "expiringcatalogpagesmall";
  static COMMUNITYGOAL = "communitygoal";
  static COMMUNITYGOALVS = "communitygoalvsmode";
  static COMMUNITYGOALVSVOTE = "communitygoalvsmodevote";
  static CATALOGPROMO = "catalogpromo";
  static CATALOGPROMOSMALL = "catalogpromosmall";
  static ACHIEVEMENTCOMPETITIONHALLOFFAME = "achievementcompetition_hall_of_fame";
  static ACHIEVEMENTCOMPETITIONPRIZES = "achievementcompetition_prizes";
  static DAILYQUEST = "dailyquest";
  static NEXT_LIMITED_RARE_COUNTDOWN = "nextlimitedrarecountdown";
  static HABBOMODERATIONPROMO = "habbomoderationpromo";
  static HABBOTALENTSPROMO = "habbotalentspromo";
  static HABBOWAYPROMO = "habbowaypromo";
  static ROOMHOPPERNETWORK = "roomhoppernetwork";
  static SAFETYQUIZPROMO = "safetyquizpromo";
  static GENERIC = "generic";
  static WIDGETCONTAINER = "widgetcontainer";
  static PROMOARTICLE = "promoarticle";
  static BONUSRARE = "bonusrare";
  static getWidgetForType(widgetType, landingView) {
    switch (widgetType) {
      case LandingViewWidgetType.AVATARIMAGE:
        return new LandingViewAvatarImageWidget(landingView);
      case LandingViewWidgetType.ACHIEVEMENTCOMPETITIONHALLOFFAME:
        return new CommunityGoalHallOfFameWidget(landingView);
      case LandingViewWidgetType.ACHIEVEMENTCOMPETITIONPRIZES:
        return new CommunityGoalPrizesWidget(landingView);
      case LandingViewWidgetType.COMMUNITYGOAL:
        return new CommunityGoalWidget(landingView);
      case LandingViewWidgetType.COMMUNITYGOALVS:
        return new CommunityGoalVsModeWidget(landingView);
      case LandingViewWidgetType.COMMUNITYGOALVSVOTE:
        return new CommunityGoalVsModeWidgetWithVoting(landingView);
      case LandingViewWidgetType.CATALOGPROMO:
        return new CatalogPromoWidget(landingView);
      case LandingViewWidgetType.CATALOGPROMOSMALL:
        return new CatalogPromoWidgetSmall(landingView);
      case LandingViewWidgetType.DAILYQUEST:
        return new DailyQuestWidget(landingView);
      case LandingViewWidgetType.EXPIRINGCATALOGPAGE:
        return new ExpiringCatalogPageWidget(landingView);
      case LandingViewWidgetType.EXPIRING_CATALOG_PAGE_SMALL:
        return new ExpiringCatalogPageSmallWidget(landingView);
      case LandingViewWidgetType.NEXT_LIMITED_RARE_COUNTDOWN:
        return new NextLimitedRareCountdownWidget(landingView);
      case LandingViewWidgetType.HABBOMODERATIONPROMO:
        return new HabboModerationPromoWidget(landingView);
      case LandingViewWidgetType.HABBOTALENTSPROMO:
        return new HabboTalentsPromoWidget(landingView);
      case LandingViewWidgetType.HABBOWAYPROMO:
        return new HabboWayPromoWidget(landingView);
      case LandingViewWidgetType.ROOMHOPPERNETWORK:
        return new RoomHopperNetworkWidget(landingView);
      case LandingViewWidgetType.SAFETYQUIZPROMO:
        return new SafetyQuizPromoWidget(landingView);
      case LandingViewWidgetType.GENERIC:
        return new GenericWidget(landingView);
      case LandingViewWidgetType.WIDGETCONTAINER:
        return new WidgetContainerWidget(landingView);
      case LandingViewWidgetType.PROMOARTICLE:
        return new PromoArticleWidget(landingView);
      case LandingViewWidgetType.BONUSRARE:
        return new BonusRarePromoWidget(landingView);
      default:
        return null;
    }
  }
};
