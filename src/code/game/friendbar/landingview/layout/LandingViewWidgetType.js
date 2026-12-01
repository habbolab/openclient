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
  static getWidgetForType(e, t) {
    switch (e) {
      case LandingViewWidgetType.AVATARIMAGE:
        return new LandingViewAvatarImageWidget(t);
      case LandingViewWidgetType.ACHIEVEMENTCOMPETITIONHALLOFFAME:
        return new CommunityGoalHallOfFameWidget(t);
      case LandingViewWidgetType.ACHIEVEMENTCOMPETITIONPRIZES:
        return new CommunityGoalPrizesWidget(t);
      case LandingViewWidgetType.COMMUNITYGOAL:
        return new CommunityGoalWidget(t);
      case LandingViewWidgetType.COMMUNITYGOALVS:
        return new CommunityGoalVsModeWidget(t);
      case LandingViewWidgetType.COMMUNITYGOALVSVOTE:
        return new CommunityGoalVsModeWidgetWithVoting(t);
      case LandingViewWidgetType.CATALOGPROMO:
        return new CatalogPromoWidget(t);
      case LandingViewWidgetType.CATALOGPROMOSMALL:
        return new CatalogPromoWidgetSmall(t);
      case LandingViewWidgetType.DAILYQUEST:
        return new DailyQuestWidget(t);
      case LandingViewWidgetType.EXPIRINGCATALOGPAGE:
        return new ExpiringCatalogPageWidget(t);
      case LandingViewWidgetType.EXPIRING_CATALOG_PAGE_SMALL:
        return new ExpiringCatalogPageSmallWidget(t);
      case LandingViewWidgetType.NEXT_LIMITED_RARE_COUNTDOWN:
        return new NextLimitedRareCountdownWidget(t);
      case LandingViewWidgetType.HABBOMODERATIONPROMO:
        return new HabboModerationPromoWidget(t);
      case LandingViewWidgetType.HABBOTALENTSPROMO:
        return new HabboTalentsPromoWidget(t);
      case LandingViewWidgetType.HABBOWAYPROMO:
        return new HabboWayPromoWidget(t);
      case LandingViewWidgetType.ROOMHOPPERNETWORK:
        return new RoomHopperNetworkWidget(t);
      case LandingViewWidgetType.SAFETYQUIZPROMO:
        return new SafetyQuizPromoWidget(t);
      case LandingViewWidgetType.GENERIC:
        return new GenericWidget(t);
      case LandingViewWidgetType.WIDGETCONTAINER:
        return new WidgetContainerWidget(t);
      case LandingViewWidgetType.PROMOARTICLE:
        return new PromoArticleWidget(t);
      case LandingViewWidgetType.BONUSRARE:
        return new BonusRarePromoWidget(t);
      default:
        return null;
    }
  }
};
