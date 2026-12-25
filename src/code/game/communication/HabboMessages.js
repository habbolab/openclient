var HabboMessages = class {
  static {
    __name(this, "HabboMessages");
  }
  events = {};
  composers = {};
  constructor() {
    this.events[messageIds.events.InitDiffieHandshakeEvent] = InitDiffieHandshakeEvent;
    this.events[messageIds.events.CompleteDiffieHandshakeEvent] = CompleteDiffieHandshakeEvent;
    this.events[messageIds.events.UserRightsMessageEvent] = UserRightsMessageEvent;
    this.events[messageIds.events.AuthenticationOKMessageEvent] = AuthenticationOKMessageEvent;
    this.events[messageIds.events.PingMessageEvent] = PingMessageEvent;
    this.events[messageIds.events.UserObjectEvent] = UserObjectEvent;
    this.events[messageIds.events.UniqueMachineIDEvent] = UniqueMachineIDEvent;
    this.events[messageIds.events.GenericErrorEvent] = GenericErrorEvent;
    this.events[messageIds.events.IdentityAccountsEvent] = IdentityAccountsEvent;
    this.events[messageIds.events.IsFirstLoginOfDayEvent] = IsFirstLoginOfDayEvent;
    this.composers[messageIds.composers.InitDiffieHandshakeMessageComposer] = InitDiffieHandshakeMessageComposer;
    this.composers[messageIds.composers.CompleteDiffieHandshakeMessageComposer] =
      CompleteDiffieHandshakeMessageComposer;
    this.composers[messageIds.composers.VersionCheckMessageComposer] = VersionCheckMessageComposer;
    this.composers[messageIds.composers.UniqueIDMessageComposer] = UniqueIDMessageComposer;
    this.composers[messageIds.composers.SSOTicketMessageComposer] = SSOTicketMessageComposer;
    this.composers[messageIds.composers.PongMessageComposer] = PongMessageComposer;
    this.composers[messageIds.composers.InfoRetrieveMessageComposer] = InfoRetrieveMessageComposer;
    this.composers[messageIds.composers.DisconnectMessageComposer] = DisconnectMessageComposer;
    this.events[messageIds.events.AvailabilityStatusMessageEvent] = AvailabilityStatusMessageEvent;
    this.events[messageIds.events.InfoHotelClosingMessageEvent] = InfoHotelClosingMessageEvent;
    this.events[messageIds.events.InfoHotelClosedMessageEvent] = InfoHotelClosedMessageEvent;
    this.events[messageIds.events.AvailabilityTimeMessageEvent] = AvailabilityTimeMessageEvent;
    this.events[messageIds.events.LoginFailedHotelClosedMessageEvent] = LoginFailedHotelClosedMessageEvent;
    this.events[messageIds.events.RestoreClientMessageEvent] = RestoreClientMessageEvent;
    this.events[messageIds.events.MessengerInitEvent] = MessengerInitEvent;
    this.events[messageIds.events.FriendListFragmentMessageEvent] = FriendListFragmentMessageEvent;
    this.events[messageIds.events.NewFriendRequestEvent] = NewFriendRequestEvent;
    this.events[messageIds.events.NewConsoleMessageEvent] = NewConsoleMessageEvent;
    this.events[messageIds.events.ConsoleMessageHistoryEvent] = ConsoleMessageHistoryEvent;
    this.events[messageIds.events.MessengerErrorEvent] = MessengerErrorEvent;
    this.events[messageIds.events.InstantMessageErrorEvent] = InstantMessageErrorEvent;
    this.events[messageIds.events.FriendRequestsEvent] = FriendRequestsEvent;
    this.events[messageIds.events.AcceptFriendResultEvent] = AcceptFriendResultEvent;
    this.events[messageIds.events.FriendListUpdateEvent] = FriendListUpdateEvent;
    this.events[messageIds.events.HabboSearchResultEvent] = HabboSearchResultEvent;
    this.events[messageIds.events.FollowFriendFailedEvent] = FollowFriendFailedEvent;
    this.events[messageIds.events.RoomInviteErrorEvent] = RoomInviteErrorEvent;
    this.events[messageIds.events.RoomInviteEvent] = RoomInviteEvent;
    this.events[messageIds.events.FindFriendsProcessResultEvent] = FindFriendsProcessResultEvent;
    this.events[messageIds.events.FriendNotificationEvent] = FriendNotificationEvent;
    this.events[messageIds.events.MiniMailNewMessageEvent] = MiniMailNewMessageEvent;
    this.events[messageIds.events.MiniMailUnreadCountEvent] = MiniMailUnreadCountEvent;
    this.events[messageIds.events.RelationshipStatusInfoEvent] = RelationshipStatusInfoEvent;
    this.composers[messageIds.composers.MessengerInitMessageComposer] = MessengerInitMessageComposer;
    this.composers[messageIds.composers.FriendListUpdateMessageComposer] = FriendListUpdateMessageComposer;
    this.composers[messageIds.composers.SendMsgMessageComposer] = SendMsgMessageComposer;
    this.composers[messageIds.composers.SendHabbiconMessageComposer] = SendHabbiconMessageComposer;
    this.composers[messageIds.composers.AcceptFriendMessageComposer] = AcceptFriendMessageComposer;
    this.composers[messageIds.composers.DeclineFriendMessageComposer] = DeclineFriendMessageComposer;
    this.composers[messageIds.composers.RequestFriendMessageComposer] = RequestFriendMessageComposer;
    this.composers[messageIds.composers.RemoveFriendMessageComposer] = RemoveFriendMessageComposer;
    this.composers[messageIds.composers.HabboSearchMessageComposer] = HabboSearchMessageComposer;
    this.composers[messageIds.composers.GetFriendRequestsMessageComposer] = GetFriendRequestsMessageComposer;
    this.composers[messageIds.composers.FollowFriendMessageComposer] = FollowFriendMessageComposer;
    this.composers[messageIds.composers.VisitUserMessageComposer] = VisitUserMessageComposer;
    this.composers[messageIds.composers.GetMessengerHistoryComposer] = GetMessengerHistoryComposer;
    this.composers[messageIds.composers.SendRoomInviteMessageComposer] = SendRoomInviteMessageComposer;
    this.composers[messageIds.composers.FindNewFriendsMessageComposer] = FindNewFriendsMessageComposer;
    this.composers[messageIds.composers.SetRelationshipStatusMessageComposer] = SetRelationshipStatusMessageComposer;
    this.composers[messageIds.composers.GetRelationshipStatusInfoMessageComposer] =
      GetRelationshipStatusInfoMessageComposer;
    this.composers[messageIds.composers.RoomNetworkOpenConnectionMessageComposer] =
      RoomNetworkOpenConnectionMessageComposer;
    this.events[messageIds.events.CreditBalanceEvent] = CreditBalanceEvent;
    this.composers[messageIds.composers.GetCreditsInfoComposer] = GetCreditsInfoComposer;
    this.events[messageIds.events.FurniListAddOrUpdateEvent] = FurniListAddOrUpdateEvent;
    this.events[messageIds.events.FurniListRemoveEvent] = FurniListRemoveEvent;
    this.events[messageIds.events.FurniListRemoveMultipleEvent] = FurniListRemoveMultipleEvent;
    this.events[messageIds.events.FurniListInvalidateEvent] = FurniListInvalidateEvent;
    this.events[messageIds.events.FurniListEvent] = FurniListEvent;
    this.events[messageIds.events.PostItPlacedEvent] = PostItPlacedEvent;
    this.composers[messageIds.composers.RequestRoomPropertySet] = RequestRoomPropertySet;
    this.composers[messageIds.composers.RequestFurniInventoryComposer] = RequestFurniInventoryComposer;
    this.composers[messageIds.composers.RequestFurniInventoryWhenNotInRoomComposer] =
      RequestFurniInventoryWhenNotInRoomComposer;
    this.events[messageIds.events.FurniByRoomInventoryEvent] = FurniByRoomInventoryEvent;
    this.composers[messageIds.composers.GetFurniByRoomInventoryComposer] = GetFurniByRoomInventoryComposer;
    this.events[messageIds.events.PickUpAllItemsFromRoomResultEvent] = PickUpAllItemsFromRoomResultEvent;
    this.composers[messageIds.composers.PickUpAllItemsFromRoomComposer] = PickUpAllItemsFromRoomComposer;
    this.events[messageIds.events.AvatarEffectsMessageEvent] = AvatarEffectsMessageEvent;
    this.events[messageIds.events.AvatarEffectAddedMessageEvent] = AvatarEffectAddedMessageEvent;
    this.events[messageIds.events.AvatarEffectActivatedMessageEvent] = AvatarEffectActivatedMessageEvent;
    this.events[messageIds.events.AvatarEffectExpiredMessageEvent] = AvatarEffectExpiredMessageEvent;
    this.events[messageIds.events.AvatarEffectSelectedMessageEvent] = AvatarEffectSelectedMessageEvent;
    this.composers[messageIds.composers.AvatarEffectSelectedComposer] = AvatarEffectSelectedComposer;
    this.composers[messageIds.composers.AvatarEffectActivatedComposer] = AvatarEffectActivatedComposer;
    this.events[messageIds.events.BadgesEvent] = BadgesEvent;
    this.composers[messageIds.composers.GetBadgesComposer] = GetBadgesComposer;
    this.composers[messageIds.composers.SetActivatedBadgesComposer] = SetActivatedBadgesComposer;
    this.composers[messageIds.composers.GetBadgePointLimitsComposer] = GetBadgePointLimitsComposer;
    this.composers[messageIds.composers.GetBadgeInfoComposer] = GetBadgeInfoComposer;
    this.events[messageIds.events.BadgePointLimitsEvent] = BadgePointLimitsEvent;
    this.events[messageIds.events.BadgeReceivedEvent] = BadgeReceivedEvent;
    this.events[messageIds.events.BadgeInfoEvent] = BadgeInfoEvent;
    this.events[messageIds.events.IsBadgeRequestFulfilledEvent] = IsBadgeRequestFulfilledEvent;
    this.composers[messageIds.composers.RequestABadgeComposer] = RequestABadgeComposer;
    this.composers[messageIds.composers.GetIsBadgeRequestFulfilledComposer] = GetIsBadgeRequestFulfilledComposer;
    this.events[messageIds.events.AchievementsEvent] = AchievementsEvent;
    this.events[messageIds.events.AchievementsScoreEvent] = AchievementsScoreEvent;
    this.events[messageIds.events.AchievementEvent] = AchievementEvent;
    this.composers[messageIds.composers.GetAchievementsComposer] = GetAchievementsComposer;
    this.events[messageIds.events.TradingYouAreNotAllowedEvent] = TradingYouAreNotAllowedEvent;
    this.events[messageIds.events.TradingOtherNotAllowedEvent] = TradingOtherNotAllowedEvent;
    this.events[messageIds.events.TradingOpenEvent] = TradingOpenEvent;
    this.events[messageIds.events.TradeOpenFailedEvent] = TradeOpenFailedEvent;
    this.events[messageIds.events.TradingNotOpenEvent] = TradingNotOpenEvent;
    this.events[messageIds.events.TradingNoSuchItemEvent] = TradingNoSuchItemEvent;
    this.events[messageIds.events.TradingItemListEvent] = TradingItemListEvent;
    this.events[messageIds.events.TradingAcceptEvent] = TradingAcceptEvent;
    this.events[messageIds.events.TradingCloseEvent] = TradingCloseEvent;
    this.events[messageIds.events.TradingConfirmationEvent] = TradingConfirmationEvent;
    this.events[messageIds.events.TradingCompletedEvent] = TradingCompletedEvent;
    this.composers[messageIds.composers.UnacceptTradingComposer] = UnacceptTradingComposer;
    this.composers[messageIds.composers.AcceptTradingComposer] = AcceptTradingComposer;
    this.composers[messageIds.composers.CloseTradingComposer] = CloseTradingComposer;
    this.composers[messageIds.composers.OpenTradingComposer] = OpenTradingComposer;
    this.composers[messageIds.composers.AddItemToTradeComposer] = AddItemToTradeComposer;
    this.composers[messageIds.composers.AddItemsToTradeComposer] = AddItemsToTradeComposer;
    this.composers[messageIds.composers.ConfirmAcceptTradingComposer] = ConfirmAcceptTradingComposer;
    this.composers[messageIds.composers.ConfirmDeclineTradingComposer] = ConfirmDeclineTradingComposer;
    this.composers[messageIds.composers.RemoveItemFromTradeComposer] = RemoveItemFromTradeComposer;
    this.composers[messageIds.composers.SelectInitialRoomComposer] = SelectInitialRoomComposer;
    this.events[messageIds.events.SelectInitialRoomEvent] = SelectInitialRoomEvent;
    this.events[messageIds.events.PetSupplementedNotificationEvent] = PetSupplementedNotificationEvent;
    this.events[messageIds.events.PetBreedingEvent] = PetBreedingEvent;
    this.events[messageIds.events.ConfirmBreedingRequestEvent] = ConfirmBreedingRequestEvent;
    this.events[messageIds.events.GoToBreedingNestFailureEvent] = GoToBreedingNestFailureEvent;
    this.events[messageIds.events.ConfirmBreedingResultEvent] = ConfirmBreedingResultEvent;
    this.events[messageIds.events.NestBreedingSuccessEvent] = NestBreedingSuccessEvent;
    this.composers[messageIds.composers.ConfirmPetBreedingComposer] = ConfirmPetBreedingComposer;
    this.composers[messageIds.composers.CancelPetBreedingComposer] = CancelPetBreedingComposer;
    this.events[messageIds.events.PetInventoryEvent] = PetInventoryEvent;
    this.events[messageIds.events.PetAddedToInventoryEvent] = PetAddedToInventoryEvent;
    this.events[messageIds.events.PetRemovedFromInventoryEvent] = PetRemovedFromInventoryEvent;
    this.events[messageIds.events.TeleportRelinkResultMessageEvent] = TeleportRelinkResultMessageEvent;
    this.composers[messageIds.composers.RelinkTeleportMessageComposer] = RelinkTeleportMessageComposer;
    this.events[messageIds.events.RenamePetResultEvent] = RenamePetResultEvent;
    this.composers[messageIds.composers.RenamePetComposer] = RenamePetComposer;
    this.events[messageIds.events.SendPetToHolidayResultEvent] = SendPetToHolidayResultEvent;
    this.composers[messageIds.composers.SendPetToHolidayComposer] = SendPetToHolidayComposer;
    this.events[messageIds.events.PetHolidayCreditValueEvent] = PetHolidayCreditValueEvent;
    this.composers[messageIds.composers.GetPetHolidayCreditValueComposer] = GetPetHolidayCreditValueComposer;
    this.events[messageIds.events.PetReceivedMessageEvent] = PetReceivedMessageEvent;
    this.composers[messageIds.composers.GetPetInventoryComposer] = GetPetInventoryComposer;
    this.events[messageIds.events.BotInventoryEvent] = BotInventoryEvent;
    this.events[messageIds.events.BotAddedToInventoryEvent] = BotAddedToInventoryEvent;
    this.events[messageIds.events.BotRemovedFromInventoryEvent] = BotRemovedFromInventoryEvent;
    this.events[messageIds.events.BotReceivedMessageEvent] = BotReceivedMessageEvent;
    this.events[messageIds.events.BotErrorEvent] = BotErrorEvent;
    this.composers[messageIds.composers.GetBotInventoryComposer] = GetBotInventoryComposer;
    this.events[messageIds.events.FigureSetIdsEvent] = FigureSetIdsEvent;
    this.events[messageIds.events.FigureSetIdAddedEvent] = FigureSetIdAddedEvent;
    this.events[messageIds.events.FigureSetIdRemovedEvent] = FigureSetIdRemovedEvent;
    this.events[messageIds.events.BotCommandConfigurationEvent] = BotCommandConfigurationEvent;
    this.events[messageIds.events.BotSkillListUpdateEvent] = BotSkillListUpdateEvent;
    this.events[messageIds.events.BotForceOpenContextMenuEvent] = BotForceOpenContextMenuEvent;
    this.composers[messageIds.composers.CommandBotComposer] = CommandBotComposer;
    this.composers[messageIds.composers.GetBotCommandConfigurationDataComposer] =
      GetBotCommandConfigurationDataComposer;
    this.events[messageIds.events.MarketplaceMakeOfferResult] = MarketplaceMakeOfferResult;
    this.events[messageIds.events.MarketplaceMakePrivateOfferResult] = MarketplaceMakePrivateOfferResult;
    this.composers[messageIds.composers.MakePrivateOfferMessageComposer] = MakePrivateOfferMessageComposer;
    this.events[messageIds.events.PrivateMarketplaceOffersReceivedEvent] = PrivateMarketplaceOffersReceivedEvent;
    this.events[messageIds.events.PrivateMarketplaceBuyOfferResultEvent] = PrivateMarketplaceBuyOfferResultEvent;
    this.events[messageIds.events.PrivateMarketplaceCancelOffersResultEvent] =
      PrivateMarketplaceCancelOffersResultEvent;
    this.events[messageIds.events.PrivateMarketplaceOffersSentEvent] = PrivateMarketplaceOffersSentEvent;
    this.composers[messageIds.composers.GetReceivedPrivateMarketplaceOffersMessageComposer] =
      GetReceivedPrivateMarketplaceOffersMessageComposer;
    this.composers[messageIds.composers.BuyPrivateMarketplaceOfferMessageComposer] =
      BuyPrivateMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.CancelPrivateMarketplaceOfferMessageComposer] =
      CancelPrivateMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.GetSentPrivateMarketplaceOffersMessageComposer] =
      GetSentPrivateMarketplaceOffersMessageComposer;
    this.composers[messageIds.composers.CancelAllPrivateMarketplaceOffersMessageComposer] =
      CancelAllPrivateMarketplaceOffersMessageComposer;
    this.events[messageIds.events.MarketplaceCanMakeOfferResult] = MarketplaceCanMakeOfferResult;
    this.events[messageIds.events.MarketplaceConfigurationEvent] = MarketplaceConfigurationEvent;
    this.events[messageIds.events.MarketplaceBuyOfferResultEvent] = MarketplaceBuyOfferResultEvent;
    this.events[messageIds.events.MarketplaceCancelOfferResultEvent] = MarketplaceCancelOfferResultEvent;
    this.events[messageIds.events.MarketPlaceOffersEvent] = MarketPlaceOffersEvent;
    this.events[messageIds.events.MarketPlaceOwnOffersEvent] = MarketPlaceOwnOffersEvent;
    this.events[messageIds.events.MarketplaceItemStatsEvent] = MarketplaceItemStatsEvent;
    this.events[messageIds.events.MarketplaceClearOwnHistoryResultEvent] = MarketplaceClearOwnHistoryResultEvent;
    this.events[messageIds.events.MarketplaceCancelAllOffersResultEvent] = MarketplaceCancelAllOffersResultEvent;
    this.events[messageIds.events.NftMarketplaceMakeOfferResultEvent] = NftMarketplaceMakeOfferResultEvent;
    this.events[messageIds.events.NftMarketplaceBuyOfferResultEvent] = NftMarketplaceBuyOfferResultEvent;
    this.events[messageIds.events.NftMarketplaceItemStatsEvent] = NftMarketplaceItemStatsEvent;
    this.composers[messageIds.composers.MakeOfferMessageComposer] = MakeOfferMessageComposer;
    this.composers[messageIds.composers.GetMarketplaceConfigurationMessageComposer] =
      GetMarketplaceConfigurationMessageComposer;
    this.composers[messageIds.composers.GetMarketplaceCanMakeOfferMessageComposer] =
      GetMarketplaceCanMakeOfferMessageComposer;
    this.composers[messageIds.composers.BuyMarketplaceTokensMessageComposer] = BuyMarketplaceTokensMessageComposer;
    this.composers[messageIds.composers.BuyMarketplaceOfferMessageComposer] = BuyMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.CancelMarketplaceOfferMessageComposer] = CancelMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.RedeemMarketplaceOfferCreditsMessageComposer] =
      RedeemMarketplaceOfferCreditsMessageComposer;
    this.composers[messageIds.composers.GetMarketplaceOffersMessageComposer] = GetMarketplaceOffersMessageComposer;
    this.composers[messageIds.composers.GetMarketplaceOwnOffersMessageComposer] =
      GetMarketplaceOwnOffersMessageComposer;
    this.composers[messageIds.composers.GetMarketplaceItemStatsComposer] = GetMarketplaceItemStatsComposer;
    this.composers[messageIds.composers.CancelAllMarketplaceOffersMessageComposer] =
      CancelAllMarketplaceOffersMessageComposer;
    this.composers[messageIds.composers.ClearMarketplaceOwnHistoryMessageComposer] =
      ClearMarketplaceOwnHistoryMessageComposer;
    this.composers[messageIds.composers.MakeNftMarketplaceOfferMessageComposer] =
      MakeNftMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.BuyNftMarketplaceOfferMessageComposer] = BuyNftMarketplaceOfferMessageComposer;
    this.composers[messageIds.composers.GetNftMarketplaceItemStatsComposer] = GetNftMarketplaceItemStatsComposer;
    this.events[messageIds.events.FurniRecolorUpdateMessageEvent] = FurniRecolorUpdateMessageEvent;
    this.composers[messageIds.composers.RecolorFurnitureMessageComposer] = RecolorFurnitureMessageComposer;
    this.events[messageIds.events.UserFlatCatsEvent] = UserFlatCatsEvent;
    this.events[messageIds.events.UserEventCatsEvent] = UserEventCatsEvent;
    this.events[messageIds.events.CanCreateRoomEventEvent] = CanCreateRoomEventEvent;
    this.events[messageIds.events.RoomEventEvent] = RoomEventEvent;
    this.events[messageIds.events.RoomAdPurchaseInfoEvent] = RoomAdPurchaseInfoEvent;
    this.events[messageIds.events.RoomEventCancelEvent] = RoomEventCancelEvent;
    this.composers[messageIds.composers.DeleteFavouriteRoomMessageComposer] = DeleteFavouriteRoomMessageComposer;
    this.composers[messageIds.composers.AddFavouriteRoomMessageComposer] = AddFavouriteRoomMessageComposer;
    this.composers[messageIds.composers.GetUserFlatCatsMessageComposer] = GetUserFlatCatsMessageComposer;
    this.composers[messageIds.composers.GetUserEventCatsMessageComposer] = GetUserEventCatsMessageComposer;
    this.composers[messageIds.composers.CancelEventMessageComposer] = CancelEventMessageComposer;
    this.composers[messageIds.composers.EditEventMessageComposer] = EditEventMessageComposer;
    this.composers[messageIds.composers.PurchaseRoomAdMessageComposer] = PurchaseRoomAdMessageComposer;
    this.composers[messageIds.composers.GetRoomAdPurchaseInfoComposer] = GetRoomAdPurchaseInfoComposer;
    this.composers[messageIds.composers.RoomAdEventTabViewedComposer] = RoomAdEventTabViewedComposer;
    this.composers[messageIds.composers.RoomAdEventTabAdClickedComposer] = RoomAdEventTabAdClickedComposer;
    this.composers[messageIds.composers.RoomAdPurchaseInitiatedComposer] = RoomAdPurchaseInitiatedComposer;
    this.events[messageIds.events.DoorbellMessageEvent] = DoorbellMessageEvent;
    this.events[messageIds.events.FlatAccessDeniedMessageEvent] = FlatAccessDeniedMessageEvent;
    this.events[messageIds.events.RoomSettingsDataEvent] = RoomSettingsDataEvent;
    this.events[messageIds.events.RoomSettingsErrorEvent] = RoomSettingsErrorEvent;
    this.events[messageIds.events.RoomSettingsSavedEvent] = RoomSettingsSavedEvent;
    this.events[messageIds.events.RoomSettingsSaveErrorEvent] = RoomSettingsSaveErrorEvent;
    this.events[messageIds.events.NoSuchFlatEvent] = NoSuchFlatEvent;
    this.events[messageIds.events.FlatControllersEvent] = FlatControllersEvent;
    this.events[messageIds.events.BannedUsersFromRoomEvent] = BannedUsersFromRoomEvent;
    this.events[messageIds.events.UserUnbannedFromRoomEvent] = UserUnbannedFromRoomEvent;
    this.events[messageIds.events.MuteAllInRoomEvent] = MuteAllInRoomEvent;
    this.events[messageIds.events.ShowEnforceRoomCategoryDialogEvent] = ShowEnforceRoomCategoryDialogEvent;
    this.events[messageIds.events.SpecialRoomEffectMessageEvent] = SpecialRoomEffectMessageEvent;
    this.composers[messageIds.composers.GetRoomSettingsMessageComposer] = GetRoomSettingsMessageComposer;
    this.composers[messageIds.composers.SaveRoomSettingsMessageComposer] = SaveRoomSettingsMessageComposer;
    this.composers[messageIds.composers.UpdateRoomFilterMessageComposer] = UpdateRoomFilterMessageComposer;
    this.composers[messageIds.composers.GetCustomRoomFilterMessageComposer] = GetCustomRoomFilterMessageComposer;
    this.composers[messageIds.composers.UpdateRoomCategoryAndTradeSettingsComposer] =
      UpdateRoomCategoryAndTradeSettingsComposer;
    this.composers[messageIds.composers.DeleteRoomMessageComposer] = DeleteRoomMessageComposer;
    this.composers[messageIds.composers.GetFlatControllersMessageComposer] = GetFlatControllersMessageComposer;
    this.composers[messageIds.composers.GetBannedUsersFromRoomMessageComposer] = GetBannedUsersFromRoomMessageComposer;
    this.composers[messageIds.composers.UnbanUserFromRoomMessageComposer] = UnbanUserFromRoomMessageComposer;
    this.events[messageIds.events.RaidProtectionCapabilityEvent] = RaidProtectionCapabilityEvent;
    this.events[messageIds.events.RaidProtectionSettingsEvent] = RaidProtectionSettingsEvent;
    this.events[messageIds.events.RaidProtectionSettingsResultEvent] = RaidProtectionSettingsResultEvent;
    this.composers[messageIds.composers.GetRaidProtectionSettingsComposer] = GetRaidProtectionSettingsComposer;
    this.composers[messageIds.composers.SaveRaidProtectionSettingsComposer] = SaveRaidProtectionSettingsComposer;
    this.events[messageIds.events.OfficialRoomsEvent] = OfficialRoomsEvent;
    this.events[messageIds.events.GuestRoomSearchResultEvent] = GuestRoomSearchResultEvent;
    this.events[messageIds.events.PopularRoomTagsResultEvent] = PopularRoomTagsResultEvent;
    this.events[messageIds.events.GetGuestRoomResultEvent] = GetGuestRoomResultEvent;
    this.events[messageIds.events.NavigatorSettingsEvent] = NavigatorSettingsEvent;
    this.events[messageIds.events.RoomInfoUpdatedEvent] = RoomInfoUpdatedEvent;
    this.events[messageIds.events.RoomThumbnailUpdateResultEvent] = RoomThumbnailUpdateResultEvent;
    this.events[messageIds.events.FavouritesEvent] = FavouritesEvent;
    this.events[messageIds.events.FavouriteChangedEvent] = FavouriteChangedEvent;
    this.events[messageIds.events.CategoriesWithVisitorCountEvent] = CategoriesWithVisitorCountEvent;
    this.events[messageIds.events.FlatCreatedEvent] = FlatCreatedEvent;
    this.events[messageIds.events.RoomRatingEvent] = RoomRatingEvent;
    this.events[messageIds.events.FlatControllerAddedEvent] = FlatControllerAddedEvent;
    this.events[messageIds.events.FlatControllerRemovedEvent] = FlatControllerRemovedEvent;
    this.events[messageIds.events.CanCreateRoomEvent] = CanCreateRoomEvent;
    this.events[messageIds.events.ConvertedRoomIdEvent] = ConvertedRoomIdEvent;
    this.composers[messageIds.composers.GetOfficialRoomsMessageComposer] = GetOfficialRoomsMessageComposer;
    this.composers[messageIds.composers.GetPopularRoomTagsMessageComposer] = GetPopularRoomTagsMessageComposer;
    this.composers[messageIds.composers.GetCategoriesWithUserCountMessageComposer] =
      GetCategoriesWithUserCountMessageComposer;
    this.composers[messageIds.composers.UpdateHomeRoomMessageComposer] = UpdateHomeRoomMessageComposer;
    this.composers[messageIds.composers.GetGuestRoomMessageComposer] = GetGuestRoomMessageComposer;
    this.composers[messageIds.composers.UpdateRoomThumbnailMessageComposer] = UpdateRoomThumbnailMessageComposer;
    this.composers[messageIds.composers.CanCreateRoomMessageComposer] = CanCreateRoomMessageComposer;
    this.composers[messageIds.composers.ConvertGlobalRoomIdMessageComposer] = ConvertGlobalRoomIdMessageComposer;
    this.composers[messageIds.composers.CreateFlatMessageComposer] = CreateFlatMessageComposer;
    this.composers[messageIds.composers.RateFlatMessageComposer] = RateFlatMessageComposer;
    this.composers[messageIds.composers.PopularRoomsSearchMessageComposer] = PopularRoomsSearchMessageComposer;
    this.composers[messageIds.composers.RoomsWithHighestScoreSearchMessageComposer] =
      RoomsWithHighestScoreSearchMessageComposer;
    this.composers[messageIds.composers.MyFriendsRoomsSearchMessageComposer] = MyFriendsRoomsSearchMessageComposer;
    this.composers[messageIds.composers.RoomsWhereMyFriendsAreSearchMessageComposer] =
      RoomsWhereMyFriendsAreSearchMessageComposer;
    this.composers[messageIds.composers.MyRoomsSearchMessageComposer] = MyRoomsSearchMessageComposer;
    this.composers[messageIds.composers.MyFavouriteRoomsSearchMessageComposer] = MyFavouriteRoomsSearchMessageComposer;
    this.composers[messageIds.composers.MyRoomHistorySearchMessageComposer] = MyRoomHistorySearchMessageComposer;
    this.composers[messageIds.composers.RoomTextSearchMessageComposer] = RoomTextSearchMessageComposer;
    this.composers[messageIds.composers.MyFrequentRoomHistorySearchMessageComposer] =
      MyFrequentRoomHistorySearchMessageComposer;
    this.composers[messageIds.composers.GuildBaseSearchMessageComposer] = GuildBaseSearchMessageComposer;
    this.composers[messageIds.composers.RoomAdSearchMessageComposer] = RoomAdSearchMessageComposer;
    this.composers[messageIds.composers.MyRoomRightsSearchMessageComposer] = MyRoomRightsSearchMessageComposer;
    this.composers[messageIds.composers.MyGuildBasesSearchMessageComposer] = MyGuildBasesSearchMessageComposer;
    this.composers[messageIds.composers.MyRecommendedRoomsMessageComposer] = MyRecommendedRoomsMessageComposer;
    this.composers[messageIds.composers.ToggleStaffPickMessageComposer] = ToggleStaffPickMessageComposer;
    this.composers[messageIds.composers.ForwardToARandomPromotedRoomMessageComposer] =
      ForwardToARandomPromotedRoomMessageComposer;
    this.composers[messageIds.composers.ForwardToSomeRoomMessageComposer] = ForwardToSomeRoomMessageComposer;
    this.composers[messageIds.composers.SetRoomSessionTagsMessageComposer] = SetRoomSessionTagsMessageComposer;
    this.events[messageIds.events.CloseConnectionMessageEvent] = CloseConnectionMessageEvent;
    this.events[messageIds.events.OpenConnectionMessageEvent] = OpenConnectionMessageEvent;
    this.events[messageIds.events.RoomQueueStatusMessageEvent] = RoomQueueStatusMessageEvent;
    this.events[messageIds.events.RoomForwardMessageEvent] = RoomForwardMessageEvent;
    this.events[messageIds.events.ChatMessageEvent] = ChatMessageEvent;
    this.events[messageIds.events.WhisperMessageEvent] = WhisperMessageEvent;
    this.events[messageIds.events.ShoutMessageEvent] = ShoutMessageEvent;
    this.events[messageIds.events.UserTypingMessageEvent] = UserTypingMessageEvent;
    this.events[messageIds.events.FloodControlMessageEvent] = FloodControlMessageEvent;
    this.events[messageIds.events.FlatAccessibleMessageEvent] = FlatAccessibleMessageEvent;
    this.events[messageIds.events.RoomReadyMessageEvent] = RoomReadyMessageEvent;
    this.events[messageIds.events.UsersMessageEvent] = UsersMessageEvent;
    this.events[messageIds.events.UserRemoveMessageEvent] = UserRemoveMessageEvent;
    this.events[messageIds.events.HeightMapMessageEvent] = HeightMapMessageEvent;
    this.events[messageIds.events.ObjectsMessageEvent] = ObjectsMessageEvent;
    this.events[messageIds.events.UserUpdateMessageEvent] = UserUpdateMessageEvent;
    this.events[messageIds.events.ItemsMessageEvent] = ItemsMessageEvent;
    this.events[messageIds.events.ItemDataUpdateMessageEvent] = ItemDataUpdateMessageEvent;
    this.events[messageIds.events.ItemAddMessageEvent] = ItemAddMessageEvent;
    this.events[messageIds.events.ItemRemoveMessageEvent] = ItemRemoveMessageEvent;
    this.events[messageIds.events.ItemRemoveMultipleMessageEvent] = ItemRemoveMultipleMessageEvent;
    this.events[messageIds.events.ItemUpdateMessageEvent] = ItemUpdateMessageEvent;
    this.events[messageIds.events.ItemStateUpdateMessageEvent] = ItemStateUpdateMessageEvent;
    this.events[messageIds.events.ObjectDataUpdateMessageEvent] = ObjectDataUpdateMessageEvent;
    this.events[messageIds.events.ObjectAddMessageEvent] = ObjectAddMessageEvent;
    this.events[messageIds.events.ObjectRemoveMessageEvent] = ObjectRemoveMessageEvent;
    this.events[messageIds.events.ObjectUpdateMessageEvent] = ObjectUpdateMessageEvent;
    this.events[messageIds.events.ObjectRemoveMultipleMessageEvent] = ObjectRemoveMultipleMessageEvent;
    this.events[messageIds.events.ObjectRemoveConfirmMessageEvent] = ObjectRemoveConfirmMessageEvent;
    this.events[messageIds.events.HeightMapUpdateMessageEvent] = HeightMapUpdateMessageEvent;
    this.events[messageIds.events.SlideObjectBundleMessageEvent] = SlideObjectBundleMessageEvent;
    this.events[messageIds.events.WiredMovementsMessageEvent] = WiredMovementsMessageEvent;
    this.events[messageIds.events.YouAreNotSpectatorMessageEvent] = YouAreNotSpectatorMessageEvent;
    this.events[messageIds.events.YouAreSpectatorMessageEvent] = YouAreSpectatorMessageEvent;
    this.events[messageIds.events.UserChangeMessageEvent] = UserChangeMessageEvent;
    this.events[messageIds.events.FigureUpdateEvent] = FigureUpdateEvent;
    this.events[messageIds.events.RoomDimmerPresetsMessageEvent] = RoomDimmerPresetsMessageEvent;
    this.events[messageIds.events.FloorHeightMapMessageEvent] = FloorHeightMapMessageEvent;
    this.events[messageIds.events.RoomEntryInfoMessageEvent] = RoomEntryInfoMessageEvent;
    this.events[messageIds.events.RoomVisualizationSettingsEvent] = RoomVisualizationSettingsEvent;
    this.events[messageIds.events.ObjectsDataUpdateMessageEvent] = ObjectsDataUpdateMessageEvent;
    this.events[messageIds.events.RoomChatSettingsMessageEvent] = RoomChatSettingsMessageEvent;
    this.events[messageIds.events.RoomFilterSettingsMessageEvent] = RoomFilterSettingsMessageEvent;
    this.events[messageIds.events.SpecialSystemChatMessageEvent] = SpecialSystemChatMessageEvent;
    this.events[messageIds.events.ItemsStateUpdateMessageEvent] = ItemsStateUpdateMessageEvent;
    this.events[messageIds.events.ConfigurationItemStatesMessageEvent] = ConfigurationItemStatesMessageEvent;
    this.events[messageIds.events.AreaHideMessageEvent] = AreaHideMessageEvent;
    this.events[messageIds.events.UserNameChangedMessageEvent] = UserNameChangedMessageEvent;
    this.events[messageIds.events.FurnitureAliasesMessageEvent] = FurnitureAliasesMessageEvent;
    this.events[messageIds.events.HandItemReceivedMessageEvent] = HandItemReceivedMessageEvent;
    this.events[messageIds.events.RemainingMutePeriodEvent] = RemainingMutePeriodEvent;
    this.events[messageIds.events.RoomPropertyMessageEvent] = RoomPropertyMessageEvent;
    this.events[messageIds.events.YouAreControllerMessageEvent] = YouAreControllerMessageEvent;
    this.events[messageIds.events.YouAreNotControllerMessageEvent] = YouAreNotControllerMessageEvent;
    this.events[messageIds.events.YouAreOwnerMessageEvent] = YouAreOwnerMessageEvent;
    this.events[messageIds.events.RequestSpamWallPostItMessageEvent] = RequestSpamWallPostItMessageEvent;
    this.events[messageIds.events.RoomMessageNotificationMessageEvent] = RoomMessageNotificationMessageEvent;
    this.events[messageIds.events.CantConnectMessageEvent] = CantConnectMessageEvent;
    this.events[messageIds.events.PetInfoMessageEvent] = PetInfoMessageEvent;
    this.events[messageIds.events.PetCommandsMessageEvent] = PetCommandsMessageEvent;
    this.events[messageIds.events.PetPlacingErrorEvent] = PetPlacingErrorEvent;
    this.events[messageIds.events.PetExperienceEvent] = PetExperienceEvent;
    this.events[messageIds.events.PetRespectFailedEvent] = PetRespectFailedEvent;
    this.events[messageIds.events.PetFigureUpdateEvent] = PetFigureUpdateEvent;
    this.events[messageIds.events.RoomEntryTileMessageEvent] = RoomEntryTileMessageEvent;
    this.events[messageIds.events.RoomOccupiedTilesMessageEvent] = RoomOccupiedTilesMessageEvent;
    this.composers[messageIds.composers.GetPetCommandsMessageComposer] = GetPetCommandsMessageComposer;
    this.composers[messageIds.composers.OpenFlatConnectionMessageComposer] = OpenFlatConnectionMessageComposer;
    this.composers[messageIds.composers.ChatMessageComposer] = ChatMessageComposer;
    this.composers[messageIds.composers.ShoutMessageComposer] = ShoutMessageComposer;
    this.composers[messageIds.composers.WhisperMessageComposer] = WhisperMessageComposer;
    this.composers[messageIds.composers.StartTypingMessageComposer] = StartTypingMessageComposer;
    this.composers[messageIds.composers.CancelTypingMessageComposer] = CancelTypingMessageComposer;
    this.composers[messageIds.composers.SignMessageComposer] = SignMessageComposer;
    this.composers[messageIds.composers.ChangeMottoMessageComposer] = ChangeMottoMessageComposer;
    this.composers[messageIds.composers.UseFurnitureMessageComposer] = UseFurnitureMessageComposer;
    this.composers[messageIds.composers.PickupObjectMessageComposer] = PickupObjectMessageComposer;
    this.composers[messageIds.composers.MoveObjectMessageComposer] = MoveObjectMessageComposer;
    this.composers[messageIds.composers.SetObjectDataMessageComposer] = SetObjectDataMessageComposer;
    this.composers[messageIds.composers.MoveAvatarMessageComposer] = MoveAvatarMessageComposer;
    this.composers[messageIds.composers.PlaceObjectMessageComposer] = PlaceObjectMessageComposer;
    this.composers[messageIds.composers.MoveWallItemMessageComposer] = MoveWallItemMessageComposer;
    this.composers[messageIds.composers.PlacePetMessageComposer] = PlacePetMessageComposer;
    this.composers[messageIds.composers.PlaceBotMessageComposer] = PlaceBotMessageComposer;
    this.composers[messageIds.composers.RemovePetFromFlatMessageComposer] = RemovePetFromFlatMessageComposer;
    this.composers[messageIds.composers.RemoveBotFromFlatMessageComposer] = RemoveBotFromFlatMessageComposer;
    this.composers[messageIds.composers.GetMOTDMessageComposer] = GetMOTDMessageComposer;
    this.composers[messageIds.composers.MovePetMessageComposer] = MovePetMessageComposer;
    this.composers[messageIds.composers.MoveEntityInFlatMessageComposer] = MoveEntityInFlatMessageComposer;
    this.composers[messageIds.composers.ChangeQueueMessageComposer] = ChangeQueueMessageComposer;
    this.composers[messageIds.composers.RoomDimmerGetPresetsMessageComposer] = RoomDimmerGetPresetsMessageComposer;
    this.composers[messageIds.composers.RoomDimmerSavePresetMessageComposer] = RoomDimmerSavePresetMessageComposer;
    this.composers[messageIds.composers.RoomDimmerChangeStateMessageComposer] = RoomDimmerChangeStateMessageComposer;
    this.composers[messageIds.composers.UseWallItemMessageComposer] = UseWallItemMessageComposer;
    this.composers[messageIds.composers.GetItemDataMessageComposer] = GetItemDataMessageComposer;
    this.composers[messageIds.composers.SetItemDataMessageComposer] = SetItemDataMessageComposer;
    this.composers[messageIds.composers.RemoveItemMessageComposer] = RemoveItemMessageComposer;
    this.composers[messageIds.composers.GetPetInfoMessageComposer] = GetPetInfoMessageComposer;
    this.composers[messageIds.composers.GetFurnitureAliasesMessageComposer] = GetFurnitureAliasesMessageComposer;
    this.composers[messageIds.composers.QuitMessageComposer] = QuitMessageComposer;
    this.composers[messageIds.composers.PlacePostItMessageComposer] = PlacePostItMessageComposer;
    this.composers[messageIds.composers.AddSpamWallPostItMessageComposer] = AddSpamWallPostItMessageComposer;
    this.events[messageIds.events.FurniRentOrBuyoutOfferMessageEvent] = FurniRentOrBuyoutOfferMessageEvent;
    this.composers[messageIds.composers.GetRentOrBuyoutOfferMessageComposer] = GetRentOrBuyoutOfferMessageComposer;
    this.composers[messageIds.composers.ExtendRentOrBuyoutFurniMessageComposer] =
      ExtendRentOrBuyoutFurniMessageComposer;
    this.composers[messageIds.composers.ExtendRentOrBuyoutStripItemMessageComposer] =
      ExtendRentOrBuyoutStripItemMessageComposer;
    this.composers[messageIds.composers.UpdateFloorPropertiesMessageComposer] = UpdateFloorPropertiesMessageComposer;
    this.composers[messageIds.composers.GetOccupiedTilesMessageComposer] = GetOccupiedTilesMessageComposer;
    this.composers[messageIds.composers.GetRoomEntryTileMessageComposer] = GetRoomEntryTileMessageComposer;
    this.composers[messageIds.composers.ClickCharacterComposer] = ClickCharacterComposer;
    this.events[messageIds.events.DanceMessageEvent] = DanceMessageEvent;
    this.events[messageIds.events.ExpressionMessageEvent] = ExpressionMessageEvent;
    this.events[messageIds.events.CarryObjectMessageEvent] = CarryObjectMessageEvent;
    this.events[messageIds.events.AvatarEffectMessageEvent] = AvatarEffectMessageEvent;
    this.events[messageIds.events.SleepMessageEvent] = SleepMessageEvent;
    this.events[messageIds.events.UseObjectMessageEvent] = UseObjectMessageEvent;
    this.composers[messageIds.composers.DanceMessageComposer] = DanceMessageComposer;
    this.composers[messageIds.composers.AvatarExpressionMessageComposer] = AvatarExpressionMessageComposer;
    this.composers[messageIds.composers.LookToMessageComposer] = LookToMessageComposer;
    this.composers[messageIds.composers.DragRotateAvatarMessageComposer] = DragRotateAvatarMessageComposer;
    this.composers[messageIds.composers.PassCarryItemMessageComposer] = PassCarryItemMessageComposer;
    this.composers[messageIds.composers.DropCarryItemMessageComposer] = DropCarryItemMessageComposer;
    this.composers[messageIds.composers.PassCarryItemToPetMessageComposer] = PassCarryItemToPetMessageComposer;
    this.composers[messageIds.composers.ChangePostureMessageComposer] = ChangePostureMessageComposer;
    this.events[messageIds.events.DiceValueMessageEvent] = DiceValueMessageEvent;
    this.events[messageIds.events.PresentOpenedMessageEvent] = PresentOpenedMessageEvent;
    this.events[messageIds.events.OpenPetPackageRequestedMessageEvent] = OpenPetPackageRequestedMessageEvent;
    this.events[messageIds.events.OpenPetPackageResultMessageEvent] = OpenPetPackageResultMessageEvent;
    this.events[messageIds.events.OneWayDoorStatusMessageEvent] = OneWayDoorStatusMessageEvent;
    this.events[messageIds.events.YoutubeDisplayVideoMessageEvent] = YoutubeDisplayVideoMessageEvent;
    this.events[messageIds.events.YoutubeDisplayPlaylistsMessageEvent] = YoutubeDisplayPlaylistsMessageEvent;
    this.events[messageIds.events.YoutubeControlVideoMessageEvent] = YoutubeControlVideoMessageEvent;
    this.events[messageIds.events.RentableSpaceStatusMessageEvent] = RentableSpaceStatusMessageEvent;
    this.events[messageIds.events.RentableSpaceRentOkMessageEvent] = RentableSpaceRentOkMessageEvent;
    this.events[messageIds.events.RentableSpaceRentFailedMessageEvent] = RentableSpaceRentFailedMessageEvent;
    this.composers[messageIds.composers.ThrowDiceMessageComposer] = ThrowDiceMessageComposer;
    this.composers[messageIds.composers.DiceOffMessageComposer] = DiceOffMessageComposer;
    this.composers[messageIds.composers.PresentOpenMessageComposer] = PresentOpenMessageComposer;
    this.composers[messageIds.composers.CreditFurniRedeemMessageComposer] = CreditFurniRedeemMessageComposer;
    this.composers[messageIds.composers.EnterOneWayDoorMessageComposer] = EnterOneWayDoorMessageComposer;
    this.composers[messageIds.composers.SpinWheelOfFortuneMessageComposer] = SpinWheelOfFortuneMessageComposer;
    this.composers[messageIds.composers.SetRandomStateMessageComposer] = SetRandomStateMessageComposer;
    this.composers[messageIds.composers.SetClothingChangeDataMessageComposer] = SetClothingChangeDataMessageComposer;
    this.composers[messageIds.composers.OpenPetPackageMessageComposer] = OpenPetPackageMessageComposer;
    this.composers[messageIds.composers.SetMannequinFigureComposer] = SetMannequinFigureComposer;
    this.composers[messageIds.composers.SetMannequinNameComposer] = SetMannequinNameComposer;
    this.composers[messageIds.composers.SetRoomBackgroundColorDataComposer] = SetRoomBackgroundColorDataComposer;
    this.composers[messageIds.composers.OpenMysteryTrophyMessageComposer] = OpenMysteryTrophyMessageComposer;
    this.composers[messageIds.composers.SetAreaHideDataComposer] = SetAreaHideDataComposer;
    this.composers[messageIds.composers.SetCustomStackingHeightComposer] = SetCustomStackingHeightComposer;
    this.composers[messageIds.composers.SetAdjacentCustomStackingHeightComposer] =
      SetAdjacentCustomStackingHeightComposer;
    this.composers[messageIds.composers.GetYoutubeDisplayStatusMessageComposer] =
      GetYoutubeDisplayStatusMessageComposer;
    this.composers[messageIds.composers.SetYoutubeDisplayPlaylistMessageComposer] =
      SetYoutubeDisplayPlaylistMessageComposer;
    this.composers[messageIds.composers.ControlYoutubeDisplayPlaybackMessageComposer] =
      ControlYoutubeDisplayPlaybackMessageComposer;
    this.composers[messageIds.composers.RentableSpaceStatusMessageComposer] = RentableSpaceStatusMessageComposer;
    this.composers[messageIds.composers.RentableSpaceRentMessageComposer] = RentableSpaceRentMessageComposer;
    this.composers[messageIds.composers.RentableSpaceCancelRentMessageComposer] =
      RentableSpaceCancelRentMessageComposer;
    this.composers[messageIds.composers.BuildersClubPlaceRoomItemMessageComposer] =
      BuildersClubPlaceRoomItemMessageComposer;
    this.composers[messageIds.composers.BuildersClubPlaceWallItemMessageComposer] =
      BuildersClubPlaceWallItemMessageComposer;
    this.composers[messageIds.composers.BuildersClubQueryFurniCountMessageComposer] =
      BuildersClubQueryFurniCountMessageComposer;
    this.composers[messageIds.composers.AmbassadorAlertMessageComposer] = AmbassadorAlertMessageComposer;
    this.composers[messageIds.composers.KickUserMessageComposer] = KickUserMessageComposer;
    this.composers[messageIds.composers.AssignRightsMessageComposer] = AssignRightsMessageComposer;
    this.composers[messageIds.composers.RemoveRightsMessageComposer] = RemoveRightsMessageComposer;
    this.composers[messageIds.composers.RemoveOwnRoomRightsRoomMessageComposer] =
      RemoveOwnRoomRightsRoomMessageComposer;
    this.composers[messageIds.composers.LetUserInMessageComposer] = LetUserInMessageComposer;
    this.composers[messageIds.composers.RemoveAllRightsMessageComposer] = RemoveAllRightsMessageComposer;
    this.composers[messageIds.composers.BanUserWithDurationMessageComposer] = BanUserWithDurationMessageComposer;
    this.composers[messageIds.composers.MuteUserMessageComposer] = MuteUserMessageComposer;
    this.composers[messageIds.composers.MuteAllInRoomComposer] = MuteAllInRoomComposer;
    this.composers[messageIds.composers.UnmuteUserMessageComposer] = UnmuteUserMessageComposer;
    this.events[messageIds.events.AccountSafetyLockStatusChangeMessageEvent] =
      AccountSafetyLockStatusChangeMessageEvent;
    this.composers[messageIds.composers.GetSelectedBadgesMessageComposer] = GetSelectedBadgesMessageComposer;
    this.composers[messageIds.composers.GetHabboGroupBadgesMessageComposer] = GetHabboGroupBadgesMessageComposer;
    this.composers[messageIds.composers.GetHabboGroupDetailsMessageComposer] = GetHabboGroupDetailsMessageComposer;
    this.composers[messageIds.composers.JoinHabboGroupMessageComposer] = JoinHabboGroupMessageComposer;
    this.composers[messageIds.composers.SelectFavouriteHabboGroupMessageComposer] =
      SelectFavouriteHabboGroupMessageComposer;
    this.composers[messageIds.composers.DeselectFavouriteHabboGroupMessageComposer] =
      DeselectFavouriteHabboGroupMessageComposer;
    this.composers[messageIds.composers.GetExtendedProfileMessageComposer] = GetExtendedProfileMessageComposer;
    this.composers[messageIds.composers.GetBadgeLeaderboardMessageComposer] = GetBadgeLeaderboardMessageComposer;
    this.composers[messageIds.composers.GetGuildCreationInfoMessageComposer] = GetGuildCreationInfoMessageComposer;
    this.composers[messageIds.composers.CreateGuildMessageComposer] = CreateGuildMessageComposer;
    this.composers[messageIds.composers.GetGuildEditInfoMessageComposer] = GetGuildEditInfoMessageComposer;
    this.composers[messageIds.composers.UpdateGuildIdentityMessageComposer] = UpdateGuildIdentityMessageComposer;
    this.composers[messageIds.composers.GetGuildEditorDataMessageComposer] = GetGuildEditorDataMessageComposer;
    this.composers[messageIds.composers.ApproveMembershipRequestMessageComposer] =
      ApproveMembershipRequestMessageComposer;
    this.composers[messageIds.composers.RejectMembershipRequestMessageComposer] =
      RejectMembershipRequestMessageComposer;
    this.composers[messageIds.composers.ApproveAllMembershipRequestsMessageComposer] =
      ApproveAllMembershipRequestsMessageComposer;
    this.composers[messageIds.composers.RemoveAdminRightsFromMemberMessageComposer] =
      RemoveAdminRightsFromMemberMessageComposer;
    this.composers[messageIds.composers.AddAdminRightsToMemberMessageComposer] = AddAdminRightsToMemberMessageComposer;
    this.composers[messageIds.composers.KickMemberMessageComposer] = KickMemberMessageComposer;
    this.composers[messageIds.composers.UpdateGuildSettingsMessageComposer] = UpdateGuildSettingsMessageComposer;
    this.composers[messageIds.composers.UpdateGuildBadgeMessageComposer] = UpdateGuildBadgeMessageComposer;
    this.composers[messageIds.composers.UpdateGuildColorsMessageComposer] = UpdateGuildColorsMessageComposer;
    this.composers[messageIds.composers.GetGuildMembersMessageComposer] = GetGuildMembersMessageComposer;
    this.composers[messageIds.composers.InviteRoomUserToGroupMessageComposer] = InviteRoomUserToGroupMessageComposer;
    this.composers[messageIds.composers.InviteFriendToGroupMessageComposer] = InviteFriendToGroupMessageComposer;
    this.composers[messageIds.composers.SetGroupInvitationSettingsMessageComposer] =
      SetGroupInvitationSettingsMessageComposer;
    this.composers[messageIds.composers.GetGroupInvitationSettingsMessageComposer] =
      GetGroupInvitationSettingsMessageComposer;
    this.composers[messageIds.composers.RejectAllGroupInvitationsMessageComposer] =
      RejectAllGroupInvitationsMessageComposer;
    this.composers[messageIds.composers.CancelGroupInvitationMessageComposer] = CancelGroupInvitationMessageComposer;
    this.composers[messageIds.composers.RespondToGroupInvitationMessageComposer] =
      RespondToGroupInvitationMessageComposer;
    this.composers[messageIds.composers.SearchGroupsMessageComposer] = SearchGroupsMessageComposer;
    this.composers[messageIds.composers.GetGuildMembershipsMessageComposer] = GetGuildMembershipsMessageComposer;
    this.composers[messageIds.composers.GetMemberGuildItemCountMessageComposer] =
      GetMemberGuildItemCountMessageComposer;
    this.composers[messageIds.composers.GetGuildFurniContextMenuInfoMessageComposer] =
      GetGuildFurniContextMenuInfoMessageComposer;
    this.composers[messageIds.composers.GetExtendedProfileByNameMessageComposer] =
      GetExtendedProfileByNameMessageComposer;
    this.composers[messageIds.composers.DeactivateGuildMessageComposer] = DeactivateGuildMessageComposer;
    this.composers[messageIds.composers.UnblockGroupMemberMessageComposer] = UnblockGroupMemberMessageComposer;
    this.events[messageIds.events.HabboUserBadgesMessageEvent] = HabboUserBadgesMessageEvent;
    this.events[messageIds.events.HabboGroupBadgesMessageEvent] = HabboGroupBadgesMessageEvent;
    this.events[messageIds.events.FavoriteMembershipUpdateMessageEvent] = FavoriteMembershipUpdateMessageEvent;
    this.events[messageIds.events.HabboGroupDetailsMessageEvent] = HabboGroupDetailsMessageEvent;
    this.events[messageIds.events.HabboGroupDeactivatedMessageEvent] = HabboGroupDeactivatedMessageEvent;
    this.events[messageIds.events.ExtendedProfileMessageEvent] = ExtendedProfileMessageEvent;
    this.events[messageIds.events.BadgeLeaderboardResultMessageEvent] = BadgeLeaderboardResultMessageEvent;
    this.events[messageIds.events.HabboGroupJoinFailedMessageEvent] = HabboGroupJoinFailedMessageEvent;
    this.events[messageIds.events.GuildCreationInfoMessageEvent] = GuildCreationInfoMessageEvent;
    this.events[messageIds.events.GuildEditInfoMessageEvent] = GuildEditInfoMessageEvent;
    this.events[messageIds.events.GuildEditorDataMessageEvent] = GuildEditorDataMessageEvent;
    this.events[messageIds.events.GuildMembershipUpdatedMessageEvent] = GuildMembershipUpdatedMessageEvent;
    this.events[messageIds.events.GuildMembershipRejectedMessageEvent] = GuildMembershipRejectedMessageEvent;
    this.events[messageIds.events.GuildEditFailedMessageEvent] = GuildEditFailedMessageEvent;
    this.events[messageIds.events.ExtendedProfileChangedMessageEvent] = ExtendedProfileChangedMessageEvent;
    this.events[messageIds.events.GuildMemberMgmtFailedMessageEvent] = GuildMemberMgmtFailedMessageEvent;
    this.events[messageIds.events.GuildMembersMessageEvent] = GuildMembersMessageEvent;
    this.events[messageIds.events.GuildMembershipsMessageEvent] = GuildMembershipsMessageEvent;
    this.events[messageIds.events.GuildCreatedMessageEvent] = GuildCreatedMessageEvent;
    this.events[messageIds.events.GuildMemberFurniCountInHQMessageEvent] = GuildMemberFurniCountInHQMessageEvent;
    this.events[messageIds.events.GroupMembershipRequestedMessageEvent] = GroupMembershipRequestedMessageEvent;
    this.events[messageIds.events.GroupInviteFriendResultMessageEvent] = GroupInviteFriendResultMessageEvent;
    this.events[messageIds.events.GroupInvitationSettingsMessageEvent] = GroupInvitationSettingsMessageEvent;
    this.events[messageIds.events.GroupInvitationCountMessageEvent] = GroupInvitationCountMessageEvent;
    this.events[messageIds.events.GroupInvitationUpdateMessageEvent] = GroupInvitationUpdateMessageEvent;
    this.events[messageIds.events.GroupInvitationActionResultMessageEvent] = GroupInvitationActionResultMessageEvent;
    this.events[messageIds.events.GroupSearchResultMessageEvent] = GroupSearchResultMessageEvent;
    this.events[messageIds.events.GroupDetailsChangedMessageEvent] = GroupDetailsChangedMessageEvent;
    this.events[messageIds.events.GuildFurniContextMenuInfoMessageEvent] = GuildFurniContextMenuInfoMessageEvent;
    this.composers[messageIds.composers.IgnoreUserMessageComposer] = IgnoreUserMessageComposer;
    this.composers[messageIds.composers.GetIgnoredUsersMessageComposer] = GetIgnoredUsersMessageComposer;
    this.composers[messageIds.composers.UnignoreUserMessageComposer] = UnignoreUserMessageComposer;
    this.events[messageIds.events.IgnoreResultMessageEvent] = IgnoreResultMessageEvent;
    this.events[messageIds.events.IgnoredUsersMessageEvent] = IgnoredUsersMessageEvent;
    this.composers[messageIds.composers.BlockUserMessageComposer] = BlockUserMessageComposer;
    this.composers[messageIds.composers.UnblockUserMessageComposer] = UnblockUserMessageComposer;
    this.composers[messageIds.composers.BlockListInitComposer] = BlockListInitComposer;
    this.events[messageIds.events.BlockListMessageEvent] = BlockListMessageEvent;
    this.events[messageIds.events.BlockUserUpdateMessageEvent] = BlockUserUpdateMessageEvent;
    this.events[messageIds.events.RespectNotificationMessageEvent] = RespectNotificationMessageEvent;
    this.events[messageIds.events.PetRespectNotificationEvent] = PetRespectNotificationEvent;
    this.composers[messageIds.composers.RespectUserMessageComposer] = RespectUserMessageComposer;
    this.composers[messageIds.composers.ReplenishRespectMessageComposer] = ReplenishRespectMessageComposer;
    this.composers[messageIds.composers.GiveStarGemToUserMessageComposer] = GiveStarGemToUserMessageComposer;
    this.composers[messageIds.composers.RespectPetMessageComposer] = RespectPetMessageComposer;
    this.events[messageIds.events.UserBannedMessageEvent] = UserBannedMessageEvent;
    this.events[messageIds.events.ModeratorCautionEvent] = ModeratorCautionEvent;
    this.events[messageIds.events.ModeratorMessageEvent] = ModeratorMessageEvent;
    this.events[messageIds.events.IssueDeletedMessageEvent] = IssueDeletedMessageEvent;
    this.events[messageIds.events.IssueInfoMessageEvent] = IssueInfoMessageEvent;
    this.events[messageIds.events.ModeratorInitMessageEvent] = ModeratorInitMessageEvent;
    this.events[messageIds.events.IssuePickFailedMessageEvent] = IssuePickFailedMessageEvent;
    this.events[messageIds.events.ModeratorUserInfoEvent] = ModeratorUserInfoEvent;
    this.events[messageIds.events.CfhChatlogEvent] = CfhChatlogEvent;
    this.events[messageIds.events.RoomChatlogEvent] = RoomChatlogEvent;
    this.events[messageIds.events.UserChatlogEvent] = UserChatlogEvent;
    this.events[messageIds.events.RoomVisitsEvent] = RoomVisitsEvent;
    this.events[messageIds.events.ModeratorRoomInfoEvent] = ModeratorRoomInfoEvent;
    this.events[messageIds.events.ModeratorActionResultMessageEvent] = ModeratorActionResultMessageEvent;
    this.events[messageIds.events.ModeratorToolPreferencesEvent] = ModeratorToolPreferencesEvent;
    this.events[messageIds.events.CfhTopicsInitMessageEvent] = CfhTopicsInitMessageEvent;
    this.events[messageIds.events.CfhSanctionMessageEvent] = CfhSanctionMessageEvent;
    this.events[messageIds.events.MySanctionStatusMessageEvent] = MySanctionStatusMessageEvent;
    this.composers[messageIds.composers.AppealCfhMessageComposer] = AppealCfhMessageComposer;
    this.composers[messageIds.composers.GetCfhMyReportStatus] = GetCfhMyReportStatus;
    this.composers[messageIds.composers.GetMySanctionStatusMessageComposer] = GetMySanctionStatusMessageComposer;
    this.events[messageIds.events.MyCfhReportStatusMessageEvent] = MyCfhReportStatusMessageEvent;
    this.events[messageIds.events.BanInfoMessageEvent] = BanInfoMessageEvent;
    this.composers[messageIds.composers.CloseIssueDefaultActionMessageComposer] =
      CloseIssueDefaultActionMessageComposer;
    this.composers[messageIds.composers.PickIssuesMessageComposer] = PickIssuesMessageComposer;
    this.composers[messageIds.composers.ReleaseIssuesMessageComposer] = ReleaseIssuesMessageComposer;
    this.composers[messageIds.composers.CloseIssuesMessageComposer] = CloseIssuesMessageComposer;
    this.composers[messageIds.composers.GetModeratorUserInfoMessageComposer] = GetModeratorUserInfoMessageComposer;
    this.composers[messageIds.composers.GetUserChatlogMessageComposer] = GetUserChatlogMessageComposer;
    this.composers[messageIds.composers.GetRoomChatlogMessageComposer] = GetRoomChatlogMessageComposer;
    this.composers[messageIds.composers.GetCfhChatlogMessageComposer] = GetCfhChatlogMessageComposer;
    this.composers[messageIds.composers.GetRoomVisitsMessageComposer] = GetRoomVisitsMessageComposer;
    this.composers[messageIds.composers.GetModeratorRoomInfoMessageComposer] = GetModeratorRoomInfoMessageComposer;
    this.composers[messageIds.composers.ModerateRoomMessageComposer] = ModerateRoomMessageComposer;
    this.composers[messageIds.composers.ModAlertMessageComposer] = ModAlertMessageComposer;
    this.composers[messageIds.composers.ModMessageMessageComposer] = ModMessageMessageComposer;
    this.composers[messageIds.composers.ModKickMessageComposer] = ModKickMessageComposer;
    this.composers[messageIds.composers.ModBanMessageComposer] = ModBanMessageComposer;
    this.composers[messageIds.composers.ModMuteMessageComposer] = ModMuteMessageComposer;
    this.composers[messageIds.composers.ModToolPreferencesComposer] = ModToolPreferencesComposer;
    this.composers[messageIds.composers.ModToolSanctionComposer] = ModToolSanctionComposer;
    this.composers[messageIds.composers.ModTradingLockMessageComposer] = ModTradingLockMessageComposer;
    this.composers[messageIds.composers.ModeratorActionMessageComposer] = ModeratorActionMessageComposer;
    this.composers[messageIds.composers.DefaultSanctionMessageComposer] = DefaultSanctionMessageComposer;
    this.composers[messageIds.composers.CallForHelpMessageComposer] = CallForHelpMessageComposer;
    this.composers[messageIds.composers.CallForHelpFromIMMessageComposer] = CallForHelpFromIMMessageComposer;
    this.composers[messageIds.composers.GetPendingCallsForHelpMessageComposer] = GetPendingCallsForHelpMessageComposer;
    this.composers[messageIds.composers.DeletePendingCallsForHelpMessageComposer] =
      DeletePendingCallsForHelpMessageComposer;
    this.composers[messageIds.composers.GetClientFaqsMessageComposer] = GetClientFaqsMessageComposer;
    this.composers[messageIds.composers.GetFaqCategoriesMessageComposer] = GetFaqCategoriesMessageComposer;
    this.composers[messageIds.composers.GetFaqTextMessageComposer] = GetFaqTextMessageComposer;
    this.composers[messageIds.composers.SearchFaqsMessageComposer] = SearchFaqsMessageComposer;
    this.composers[messageIds.composers.GetFaqCategoryMessageComposer] = GetFaqCategoryMessageComposer;
    this.events[messageIds.events.CallForHelpReplyMessageEvent] = CallForHelpReplyMessageEvent;
    this.events[messageIds.events.CallForHelpPendingCallsMessageEvent] = CallForHelpPendingCallsMessageEvent;
    this.events[messageIds.events.CallForHelpPendingCallsDeletedMessageEvent] =
      CallForHelpPendingCallsDeletedMessageEvent;
    this.events[messageIds.events.CallForHelpResultMessageEvent] = CallForHelpResultMessageEvent;
    this.events[messageIds.events.FaqClientFaqsMessageEvent] = FaqClientFaqsMessageEvent;
    this.events[messageIds.events.FaqCategoriesMessageEvent] = FaqCategoriesMessageEvent;
    this.events[messageIds.events.FaqTextMessageEvent] = FaqTextMessageEvent;
    this.events[messageIds.events.FaqSearchResultsMessageEvent] = FaqSearchResultsMessageEvent;
    this.events[messageIds.events.FaqCategoryMessageEvent] = FaqCategoryMessageEvent;
    this.events[messageIds.events.IssueCloseNotificationMessageEvent] = IssueCloseNotificationMessageEvent;
    this.events[messageIds.events.HotelMergeNameChangeEvent] = HotelMergeNameChangeEvent;
    this.composers[messageIds.composers.GetHotLooksMessageComposer] = GetHotLooksMessageComposer;
    this.events[messageIds.events.HotLooksMessageEvent] = HotLooksMessageEvent;
    this.composers[messageIds.composers.GetUserNftWardrobeMessageComposer] = GetUserNftWardrobeMessageComposer;
    this.composers[messageIds.composers.SaveUserNftWardrobeMessageComposer] = SaveUserNftWardrobeMessageComposer;
    this.composers[messageIds.composers.GetSelectedNftWardrobeOutfitMessageComposer] =
      GetSelectedNftWardrobeOutfitMessageComposer;
    this.composers[messageIds.composers.GetUserNftChatStylesMessageComposer] = GetUserNftChatStylesMessageComposer;
    this.composers[messageIds.composers.GetNftCreditsMessageComposer] = GetNftCreditsMessageComposer;
    this.composers[messageIds.composers.GetSilverMessageComposer] = GetSilverMessageComposer;
    this.events[messageIds.events.UserNftWardrobeMessageEvent] = UserNftWardrobeMessageEvent;
    this.events[messageIds.events.UserNftWardrobeSelectionMessageEvent] = UserNftWardrobeSelectionMessageEvent;
    this.events[messageIds.events.UserNftChatStylesMessageEvent] = UserNftChatStylesMessageEvent;
    this.events[messageIds.events.ErrorReportEvent] = ErrorReportEvent;
    this.composers[messageIds.composers.SetChatPreferencesMessageComposer] = SetChatPreferencesMessageComposer;
    this.composers[messageIds.composers.SetIgnoreRoomInvitesMessageComposer] = SetIgnoreRoomInvitesMessageComposer;
    this.composers[messageIds.composers.SetRoomCameraPreferencesMessageComposer] =
      SetRoomCameraPreferencesMessageComposer;
    this.composers[messageIds.composers.SetNewNavigatorWindowPreferencesMessageComposer] =
      SetNewNavigatorWindowPreferencesMessageComposer;
    this.composers[messageIds.composers.SetUIFlagsMessageComposer] = SetUIFlagsMessageComposer;
    this.composers[messageIds.composers.SetChatStylePreferenceComposer] = SetChatStylePreferenceComposer;
    this.events[messageIds.events.UserPurchasableChatStylesMessageEvent] = UserPurchasableChatStylesMessageEvent;
    this.events[messageIds.events.UserPurchasableChatStyleChangedMessageEvent] =
      UserPurchasableChatStyleChangedMessageEvent;
    this.composers[messageIds.composers.GetDiscordPreferencesMessageComposer] = GetDiscordPreferencesMessageComposer;
    this.composers[messageIds.composers.SetDiscordPreferencesMessageComposer] = SetDiscordPreferencesMessageComposer;
    this.composers[messageIds.composers.SetOnlineIndicatorPreferenceMessageComposer] =
      SetOnlineIndicatorPreferenceMessageComposer;
    this.events[messageIds.events.DiscordPreferencesEvent] = DiscordPreferencesEvent;
    this.composers[messageIds.composers.GetEmailStatusComposer] = GetEmailStatusComposer;
    this.composers[messageIds.composers.ChangeEmailComposer] = ChangeEmailComposer;
    this.events[messageIds.events.EmailStatusResultEvent] = EmailStatusResultEvent;
    this.events[messageIds.events.ChangeEmailResultEvent] = ChangeEmailResultEvent;
    this.composers[messageIds.composers.GetPromoArticlesMessageComposer] = GetPromoArticlesMessageComposer;
    this.composers[messageIds.composers.CommunityGoalVoteMessageComposer] = CommunityGoalVoteMessageComposer;
    this.events[messageIds.events.PromoArticlesMessageEvent] = PromoArticlesMessageEvent;
    this.events[messageIds.events.CommunityVoteReceivedEvent] = CommunityVoteReceivedEvent;
    this.composers[messageIds.composers.ProgressTreasureHuntMessageComposer] = ProgressTreasureHuntMessageComposer;
    this.events[messageIds.events.TreasureHuntUpdateMessageEvent] = TreasureHuntUpdateMessageEvent;
    this.events[messageIds.events.TreasureHuntFailMessageEvent] = TreasureHuntFailMessageEvent;
    this.events[messageIds.events.TreasureHuntFirstWinnerMessageEvent] = TreasureHuntFirstWinnerMessageEvent;
    this.events[messageIds.events.ScrSendUserInfoEvent] = ScrSendUserInfoEvent;
    this.events[messageIds.events.ScrSendKickbackInfoMessageEvent] = ScrSendKickbackInfoMessageEvent;
    this.composers[messageIds.composers.ScrGetUserInfoMessageComposer] = ScrGetUserInfoMessageComposer;
    this.composers[messageIds.composers.ScrGetKickbackInfoMessageComposer] = ScrGetKickbackInfoMessageComposer;
    this.events[messageIds.events.HabboBroadcastMessageEvent] = HabboBroadcastMessageEvent;
    this.events[messageIds.events.ClubGiftNotificationEvent] = ClubGiftNotificationEvent;
    this.events[messageIds.events.HabboAchievementNotificationMessageEvent] = HabboAchievementNotificationMessageEvent;
    this.events[messageIds.events.HabboActivityPointNotificationMessageEvent] =
      HabboActivityPointNotificationMessageEvent;
    this.events[messageIds.events.ActivityPointsMessageEvent] = ActivityPointsMessageEvent;
    this.events[messageIds.events.InfoFeedEnableMessageEvent] = InfoFeedEnableMessageEvent;
    this.events[messageIds.events.PetLevelNotificationEvent] = PetLevelNotificationEvent;
    this.events[messageIds.events.MOTDNotificationEvent] = MOTDNotificationEvent;
    this.events[messageIds.events.NotificationDialogMessageEvent] = NotificationDialogMessageEvent;
    this.events[messageIds.events.AchievementResolutionsMessageEvent] = AchievementResolutionsMessageEvent;
    this.events[messageIds.events.AchievementResolutionCompletedMessageEvent] =
      AchievementResolutionCompletedMessageEvent;
    this.events[messageIds.events.AchievementResolutionProgressMessageEvent] =
      AchievementResolutionProgressMessageEvent;
    this.events[messageIds.events.UnseenItemsEvent] = UnseenItemsEvent;
    this.composers[messageIds.composers.ResetUnseenItemsComposer] = ResetUnseenItemsComposer;
    this.composers[messageIds.composers.ResetUnseenItemIdsComposer] = ResetUnseenItemIdsComposer;
    this.events[messageIds.events.CatalogIndexMessageEvent] = CatalogIndexMessageEvent;
    this.events[messageIds.events.CatalogPageMessageEvent] = CatalogPageMessageEvent;
    this.events[messageIds.events.PurchaseErrorMessageEvent] = PurchaseErrorMessageEvent;
    this.events[messageIds.events.PurchaseOKMessageEvent] = PurchaseOKMessageEvent;
    this.events[messageIds.events.NotEnoughBalanceMessageEvent] = NotEnoughBalanceMessageEvent;
    this.events[messageIds.events.GiftReceiverNotFoundEvent] = GiftReceiverNotFoundEvent;
    this.events[messageIds.events.PurchaseNotAllowedMessageEvent] = PurchaseNotAllowedMessageEvent;
    this.events[messageIds.events.CatalogPublishedMessageEvent] = CatalogPublishedMessageEvent;
    this.events[messageIds.events.VoucherRedeemOkMessageEvent] = VoucherRedeemOkMessageEvent;
    this.events[messageIds.events.VoucherRedeemErrorMessageEvent] = VoucherRedeemErrorMessageEvent;
    this.events[messageIds.events.GiftWrappingConfigurationEvent] = GiftWrappingConfigurationEvent;
    this.events[messageIds.events.IsOfferGiftableMessageEvent] = IsOfferGiftableMessageEvent;
    this.events[messageIds.events.ClubGiftInfoEvent] = ClubGiftInfoEvent;
    this.events[messageIds.events.ClubGiftSelectedEvent] = ClubGiftSelectedEvent;
    this.events[messageIds.events.HabboClubOffersMessageEvent] = HabboClubOffersMessageEvent;
    this.events[messageIds.events.SellablePetPalettesMessageEvent] = SellablePetPalettesMessageEvent;
    this.events[messageIds.events.PetBreedingResultEvent] = PetBreedingResultEvent;
    this.events[messageIds.events.HabboClubExtendOfferMessageEvent] = HabboClubExtendOfferMessageEvent;
    this.events[messageIds.events.DirectSMSClubBuyAvailableMessageEvent] = DirectSMSClubBuyAvailableMessageEvent;
    this.events[messageIds.events.SeasonalCalendarDailyOfferMessageEvent] = SeasonalCalendarDailyOfferMessageEvent;
    this.events[messageIds.events.SnowWarGameTokensMessageEvent] = SnowWarGameTokensMessageEvent;
    this.events[messageIds.events.BundleDiscountRulesetMessageEvent] = BundleDiscountRulesetMessageEvent;
    this.events[messageIds.events.LimitedEditionSoldOutEvent] = LimitedEditionSoldOutEvent;
    this.events[messageIds.events.ProductOfferEvent] = ProductOfferEvent;
    this.events[messageIds.events.CatalogPageWithEarliestExpiryMessageEvent] =
      CatalogPageWithEarliestExpiryMessageEvent;
    this.events[messageIds.events.LimitedOfferAppearingNextMessageEvent] = LimitedOfferAppearingNextMessageEvent;
    this.events[messageIds.events.CatalogPageExpirationEvent] = CatalogPageExpirationEvent;
    this.events[messageIds.events.BonusRareInfoMessageEvent] = BonusRareInfoMessageEvent;
    this.events[messageIds.events.BuildersClubSubscriptionStatusMessageEvent] =
      BuildersClubSubscriptionStatusMessageEvent;
    this.events[messageIds.events.BuildersClubFurniCountMessageEvent] = BuildersClubFurniCountMessageEvent;
    this.events[messageIds.events.BuildersClubPlacementWarningMessageEvent] = BuildersClubPlacementWarningMessageEvent;
    this.composers[messageIds.composers.PurchaseFromCatalogComposer] = PurchaseFromCatalogComposer;
    this.composers[messageIds.composers.PurchaseFromCatalogAsGiftComposer] = PurchaseFromCatalogAsGiftComposer;
    this.composers[messageIds.composers.GetGiftWrappingConfigurationComposer] = GetGiftWrappingConfigurationComposer;
    this.composers[messageIds.composers.GetClubGiftMessageComposer] = GetClubGiftMessageComposer;
    this.composers[messageIds.composers.SelectClubGiftComposer] = SelectClubGiftComposer;
    this.composers[messageIds.composers.GetCatalogIndexComposer] = GetCatalogIndexComposer;
    this.composers[messageIds.composers.GetCatalogPageComposer] = GetCatalogPageComposer;
    this.composers[messageIds.composers.RedeemVoucherMessageComposer] = RedeemVoucherMessageComposer;
    this.composers[messageIds.composers.GetIsOfferGiftableComposer] = GetIsOfferGiftableComposer;
    this.composers[messageIds.composers.GetClubOffersMessageComposer] = GetClubOffersMessageComposer;
    this.composers[messageIds.composers.GetSellablePetPalettesComposer] = GetSellablePetPalettesComposer;
    this.composers[messageIds.composers.MarkCatalogNewAdditionsPageOpenedComposer] =
      MarkCatalogNewAdditionsPageOpenedComposer;
    this.composers[messageIds.composers.GetHabboClubExtendOfferMessageComposer] =
      GetHabboClubExtendOfferMessageComposer;
    this.composers[messageIds.composers.PurchaseVipMembershipExtensionComposer] =
      PurchaseVipMembershipExtensionComposer;
    this.composers[messageIds.composers.PurchaseBasicMembershipExtensionComposer] =
      PurchaseBasicMembershipExtensionComposer;
    this.composers[messageIds.composers.GetHabboBasicMembershipExtendOfferComposer] =
      GetHabboBasicMembershipExtendOfferComposer;
    this.composers[messageIds.composers.GetDirectClubBuyAvailableComposer] = GetDirectClubBuyAvailableComposer;
    this.composers[messageIds.composers.GetSeasonalCalendarDailyComposer] = GetSeasonalCalendarDailyComposer;
    this.composers[messageIds.composers.GetCatalogPageWithEarliestExpiryComposer] =
      GetCatalogPageWithEarliestExpiryComposer;
    this.composers[messageIds.composers.GetSnowWarGameTokensOfferComposer] = GetSnowWarGameTokensOfferComposer;
    this.composers[messageIds.composers.PurchaseSnowWarGameTokensOfferComposer] =
      PurchaseSnowWarGameTokensOfferComposer;
    this.composers[messageIds.composers.GetBundleDiscountRulesetComposer] = GetBundleDiscountRulesetComposer;
    this.composers[messageIds.composers.GetProductOfferComposer] = GetProductOfferComposer;
    this.composers[messageIds.composers.GetLimitedOfferAppearingNextComposer] = GetLimitedOfferAppearingNextComposer;
    this.composers[messageIds.composers.GetCatalogPageExpirationComposer] = GetCatalogPageExpirationComposer;
    this.composers[messageIds.composers.GetBonusRareInfoMessageComposer] = GetBonusRareInfoMessageComposer;
    this.composers[messageIds.composers.CustomizePetWithFurniComposer] = CustomizePetWithFurniComposer;
    this.composers[messageIds.composers.BreedPetsMessageComposer] = BreedPetsMessageComposer;
    this.composers[messageIds.composers.RemoveSaddleFromPetMessageComposer] = RemoveSaddleFromPetMessageComposer;
    this.composers[messageIds.composers.MountPetMessageComposer] = MountPetMessageComposer;
    this.composers[messageIds.composers.TogglePetRidingPermissionMessageComposer] =
      TogglePetRidingPermissionMessageComposer;
    this.composers[messageIds.composers.TogglePetBreedingPermissionMessageComposer] =
      TogglePetBreedingPermissionMessageComposer;
    this.composers[messageIds.composers.PetSelectedMessageComposer] = PetSelectedMessageComposer;
    this.composers[messageIds.composers.HarvestPetMessageComposer] = HarvestPetMessageComposer;
    this.composers[messageIds.composers.CompostPlantMessageComposer] = CompostPlantMessageComposer;
    this.composers[messageIds.composers.GiveSupplementToPetMessageComposer] = GiveSupplementToPetMessageComposer;
    this.events[messageIds.events.RecyclerPrizesMessageEvent] = RecyclerPrizesMessageEvent;
    this.events[messageIds.events.RecyclerStatusMessageEvent] = RecyclerStatusMessageEvent;
    this.events[messageIds.events.RecyclerFinishedMessageEvent] = RecyclerFinishedMessageEvent;
    this.composers[messageIds.composers.GetRecyclerPrizesMessageComposer] = GetRecyclerPrizesMessageComposer;
    this.composers[messageIds.composers.GetRecyclerStatusMessageComposer] = GetRecyclerStatusMessageComposer;
    this.composers[messageIds.composers.RecycleItemsMessageComposer] = RecycleItemsMessageComposer;
    this.composers[messageIds.composers.InterstitialShownMessageComposer] = InterstitialShownMessageComposer;
    this.composers[messageIds.composers.GetInterstitialMessageComposer] = GetInterstitialMessageComposer;
    this.events[messageIds.events.InterstitialMessageEvent] = InterstitialMessageEvent;
    this.events[messageIds.events.RoomAdErrorEvent] = RoomAdErrorEvent;
    this.composers[messageIds.composers.LatencyPingRequestMessageComposer] = LatencyPingRequestMessageComposer;
    this.composers[messageIds.composers.LatencyPingReportMessageComposer] = LatencyPingReportMessageComposer;
    this.composers[messageIds.composers.PerformanceLogMessageComposer] = PerformanceLogMessageComposer;
    this.composers[messageIds.composers.LagWarningReportMessageComposer] = LagWarningReportMessageComposer;
    this.composers[messageIds.composers.EventLogMessageComposer] = EventLogMessageComposer;
    this.events[messageIds.events.LatencyPingResponseMessageEvent] = LatencyPingResponseMessageEvent;
    this.events[messageIds.events.PollOfferEvent] = PollOfferEvent;
    this.events[messageIds.events.PollContentsEvent] = PollContentsEvent;
    this.events[messageIds.events.PollErrorEvent] = PollErrorEvent;
    this.events[messageIds.events.QuestionEvent] = QuestionEvent;
    this.events[messageIds.events.QuestionAnsweredEvent] = QuestionAnsweredEvent;
    this.events[messageIds.events.QuestionFinishedEvent] = QuestionFinishedEvent;
    this.composers[messageIds.composers.PollRejectComposer] = PollRejectComposer;
    this.composers[messageIds.composers.PollStartComposer] = PollStartComposer;
    this.composers[messageIds.composers.PollAnswerComposer] = PollAnswerComposer;
    this.events[messageIds.events.ApproveNameMessageEvent] = ApproveNameMessageEvent;
    this.events[messageIds.events.PetStatusUpdateEvent] = PetStatusUpdateEvent;
    this.events[messageIds.events.PetLevelUpdateEvent] = PetLevelUpdateEvent;
    this.composers[messageIds.composers.ApproveNameMessageComposer] = ApproveNameMessageComposer;
    this.composers[messageIds.composers.GetOfficialSongIdMessageComposer] = GetOfficialSongIdMessageComposer;
    this.composers[messageIds.composers.GetSoundMachinePlayListMessageComposer] =
      GetSoundMachinePlayListMessageComposer;
    this.composers[messageIds.composers.GetNowPlayingMessageComposer] = GetNowPlayingMessageComposer;
    this.composers[messageIds.composers.GetSongInfoMessageComposer] = GetSongInfoMessageComposer;
    this.composers[messageIds.composers.GetSoundSettingsComposer] = GetSoundSettingsComposer;
    this.composers[messageIds.composers.SetSoundSettingsComposer] = SetSoundSettingsComposer;
    this.composers[messageIds.composers.AddJukeboxDiskComposer] = AddJukeboxDiskComposer;
    this.composers[messageIds.composers.RemoveJukeboxDiskComposer] = RemoveJukeboxDiskComposer;
    this.composers[messageIds.composers.GetJukeboxPlayListMessageComposer] = GetJukeboxPlayListMessageComposer;
    this.composers[messageIds.composers.GetUserSongDisksMessageComposer] = GetUserSongDisksMessageComposer;
    this.events[messageIds.events.OfficialSongIdMessageEvent] = OfficialSongIdMessageEvent;
    this.events[messageIds.events.AccountPreferencesEvent] = AccountPreferencesEvent;
    this.events[messageIds.events.TraxSongInfoMessageEvent] = TraxSongInfoMessageEvent;
    this.events[messageIds.events.PlayListMessageEvent] = PlayListMessageEvent;
    this.events[messageIds.events.UserSongDisksInventoryMessageEvent] = UserSongDisksInventoryMessageEvent;
    this.events[messageIds.events.JukeboxSongDisksMessageEvent] = JukeboxSongDisksMessageEvent;
    this.events[messageIds.events.PlayListSongAddedMessageEvent] = PlayListSongAddedMessageEvent;
    this.events[messageIds.events.NowPlayingMessageEvent] = NowPlayingMessageEvent;
    this.events[messageIds.events.CallForHelpDisabledNotifyMessageEvent] = CallForHelpDisabledNotifyMessageEvent;
    this.events[messageIds.events.JukeboxPlayListFullMessageEvent] = JukeboxPlayListFullMessageEvent;
    this.composers[messageIds.composers.GetWardrobeMessageComposer] = GetWardrobeMessageComposer;
    this.composers[messageIds.composers.SaveWardrobeOutfitMessageComposer] = SaveWardrobeOutfitMessageComposer;
    this.events[messageIds.events.WardrobeMessageEvent] = WardrobeMessageEvent;
    this.composers[messageIds.composers.ChangeUserNameInRoomMessageComposer] = ChangeUserNameInRoomMessageComposer;
    this.composers[messageIds.composers.CheckUserNameMessageComposer] = CheckUserNameMessageComposer;
    this.events[messageIds.events.PaidNameChangeOfferMessageEvent] = PaidNameChangeOfferMessageEvent;
    this.events[messageIds.events.PurchaseNameChangeResultMessageEvent] = PurchaseNameChangeResultMessageEvent;
    this.events[messageIds.events.UserNameReservationsMessageEvent] = UserNameReservationsMessageEvent;
    this.composers[messageIds.composers.PurchaseNameChangeMessageComposer] = PurchaseNameChangeMessageComposer;
    this.composers[messageIds.composers.ReleaseNameReservationMessageComposer] = ReleaseNameReservationMessageComposer;
    this.events[messageIds.events.UnlinkAccountResultMessageEvent] = UnlinkAccountResultMessageEvent;
    this.events[messageIds.events.LinkedAccountsMessageEvent] = LinkedAccountsMessageEvent;
    this.composers[messageIds.composers.UnlinkAccountMessageComposer] = UnlinkAccountMessageComposer;
    this.composers[messageIds.composers.GetLinkedAccountsMessageComposer] = GetLinkedAccountsMessageComposer;
    this.composers[messageIds.composers.GetAvatarRosterMessageComposer] = GetAvatarRosterMessageComposer;
    this.composers[messageIds.composers.CreateAvatarMessageComposer] = CreateAvatarMessageComposer;
    this.composers[messageIds.composers.SwitchAvatarMessageComposer] = SwitchAvatarMessageComposer;
    this.events[messageIds.events.AvatarRosterMessageEvent] = AvatarRosterMessageEvent;
    this.events[messageIds.events.AvatarCreatedMessageEvent] = AvatarCreatedMessageEvent;
    this.events[messageIds.events.AvatarSwitchResultMessageEvent] = AvatarSwitchResultMessageEvent;
    this.events[messageIds.events.AvatarManagementStateMessageEvent] = AvatarManagementStateMessageEvent;
    this.events[messageIds.events.ChangeUserNameResultMessageEvent] = ChangeUserNameResultMessageEvent;
    this.events[messageIds.events.CheckUserNameResultMessageEvent] = CheckUserNameResultMessageEvent;
    this.composers[messageIds.composers.ChangeUserNameMessageComposer] = ChangeUserNameMessageComposer;
    this.composers[messageIds.composers.UpdateFigureDataMessageComposer] = UpdateFigureDataMessageComposer;
    this.composers[messageIds.composers.CustomizeAvatarWithFurniMessageComposer] =
      CustomizeAvatarWithFurniMessageComposer;
    this.composers[messageIds.composers.UpdateTriggerMessageComposer] = UpdateTriggerMessageComposer;
    this.composers[messageIds.composers.UpdateActionMessageComposer] = UpdateActionMessageComposer;
    this.composers[messageIds.composers.UpdateConditionMessageComposer] = UpdateConditionMessageComposer;
    this.composers[messageIds.composers.OpenMessageComposer] = OpenMessageComposer;
    this.composers[messageIds.composers.ApplySnapshotMessageComposer] = ApplySnapshotMessageComposer;
    this.composers[messageIds.composers.UpdateAddonMessageComposer] = UpdateAddonMessageComposer;
    this.composers[messageIds.composers.UpdateSelectorMessageComposer] = UpdateSelectorMessageComposer;
    this.composers[messageIds.composers.UpdateVariableMessageComposer] = UpdateVariableMessageComposer;
    this.composers[messageIds.composers.WiredGenerateWebApiKeyMessageComposer] = WiredGenerateWebApiKeyMessageComposer;
    this.composers[messageIds.composers.WiredGetRoomStatsMessageComposer] = WiredGetRoomStatsMessageComposer;
    this.composers[messageIds.composers.WiredGetErrorLogsMessageComposer] = WiredGetErrorLogsMessageComposer;
    this.composers[messageIds.composers.WiredGetAllVariableHoldersMessageComposer] =
      WiredGetAllVariableHoldersMessageComposer;
    this.composers[messageIds.composers.WiredGetVariablesForObjectMessageComposer] =
      WiredGetVariablesForObjectMessageComposer;
    this.composers[messageIds.composers.WiredSetObjectVariableValueMessageComposer] =
      WiredSetObjectVariableValueMessageComposer;
    this.composers[messageIds.composers.WiredSetRoomSettingsMessageComposer] = WiredSetRoomSettingsMessageComposer;
    this.composers[messageIds.composers.WiredSetPreferencesMessageComposer] = WiredSetPreferencesMessageComposer;
    this.composers[messageIds.composers.WiredClearErrorLogsMessageComposer] = WiredClearErrorLogsMessageComposer;
    this.composers[messageIds.composers.ClickFurniMessageComposer] = ClickFurniMessageComposer;
    this.composers[messageIds.composers.WiredGetRoomSettingsMessageComposer] = WiredGetRoomSettingsMessageComposer;
    this.composers[messageIds.composers.WiredGetAllVariablesHashMessageComposer] =
      WiredGetAllVariablesHashMessageComposer;
    this.composers[messageIds.composers.WiredGetAllVariablesDiffsMessageComposer] =
      WiredGetAllVariablesDiffsMessageComposer;
    this.composers[messageIds.composers.WiredClickUserMessageComposer] = WiredClickUserMessageComposer;
    this.composers[messageIds.composers.WiredGetVariableOwnersPageComposer] = WiredGetVariableOwnersPageComposer;
    this.composers[messageIds.composers.WiredGetUserPermanentVariablesComposer] =
      WiredGetUserPermanentVariablesComposer;
    this.composers[messageIds.composers.WiredSetUserPermanentVariableComposer] = WiredSetUserPermanentVariableComposer;
    this.composers[messageIds.composers.WiredGetRoomLogsComposer] = WiredGetRoomLogsComposer;
    this.composers[messageIds.composers.WiredUpdateRoomComposer] = WiredUpdateRoomComposer;
    this.composers[messageIds.composers.WiredDeleteAllVariableHoldersMessageComposer] =
      WiredDeleteAllVariableHoldersMessageComposer;
    this.events[messageIds.events.WiredFurniTriggerEvent] = WiredFurniTriggerEvent;
    this.events[messageIds.events.WiredFurniActionEvent] = WiredFurniActionEvent;
    this.events[messageIds.events.WiredFurniConditionEvent] = WiredFurniConditionEvent;
    this.events[messageIds.events.OpenEvent] = OpenEvent;
    this.events[messageIds.events.WiredRewardResultMessageEvent] = WiredRewardResultMessageEvent;
    this.events[messageIds.events.WiredValidationErrorEvent] = WiredValidationErrorEvent;
    this.events[messageIds.events.WiredSaveSuccessEvent] = WiredSaveSuccessEvent;
    this.events[messageIds.events.WiredFurniAddonEvent] = WiredFurniAddonEvent;
    this.events[messageIds.events.WiredFurniSelectorEvent] = WiredFurniSelectorEvent;
    this.events[messageIds.events.WiredFurniVariableEvent] = WiredFurniVariableEvent;
    this.events[messageIds.events.WiredWebApiKeyResultEvent] = WiredWebApiKeyResultEvent;
    this.events[messageIds.events.WiredRoomStatsEvent] = WiredRoomStatsEvent;
    this.events[messageIds.events.WiredErrorLogsEvent] = WiredErrorLogsEvent;
    this.events[messageIds.events.WiredAllVariableHoldersEvent] = WiredAllVariableHoldersEvent;
    this.events[messageIds.events.WiredVariablesForObjectEvent] = WiredVariablesForObjectEvent;
    this.events[messageIds.events.WiredMenuErrorEvent] = WiredMenuErrorEvent;
    this.events[messageIds.events.WiredRoomSettingsEvent] = WiredRoomSettingsEvent;
    this.events[messageIds.events.WiredPermissionsEvent] = WiredPermissionsEvent;
    this.events[messageIds.events.WiredAllVariablesHashEvent] = WiredAllVariablesHashEvent;
    this.events[messageIds.events.WiredAllVariablesDiffsEvent] = WiredAllVariablesDiffsEvent;
    this.events[messageIds.events.WiredEnvironmentMessageEvent] = WiredEnvironmentMessageEvent;
    this.events[messageIds.events.WiredClickUserResponseEvent] = WiredClickUserResponseEvent;
    this.composers[messageIds.composers.GetUserHabbiconsMessageComposer] = GetUserHabbiconsMessageComposer;
    this.composers[messageIds.composers.TriggerHabbiconMessageComposer] = TriggerHabbiconMessageComposer;
    this.composers[messageIds.composers.BuyHabbiconMessageComposer] = BuyHabbiconMessageComposer;
    this.composers[messageIds.composers.ClaimHabbiconMessageComposer] = ClaimHabbiconMessageComposer;
    this.composers[messageIds.composers.GetHabbiconShopDataMessageComposer] = GetHabbiconShopDataMessageComposer;
    this.composers[messageIds.composers.FavoriteHabbiconMessageComposer] = FavoriteHabbiconMessageComposer;
    this.composers[messageIds.composers.UnfavoriteHabbiconMessageComposer] = UnfavoriteHabbiconMessageComposer;
    this.composers[messageIds.composers.GetHabbiconInfoMessageComposer] = GetHabbiconInfoMessageComposer;
    this.composers[messageIds.composers.BuyHabbiconCollectionMessageComposer] = BuyHabbiconCollectionMessageComposer;
    this.events[messageIds.events.UserHabbiconsEvent] = UserHabbiconsEvent;
    this.events[messageIds.events.UserHabbiconStatusChangedEvent] = UserHabbiconStatusChangedEvent;
    this.events[messageIds.events.RoomUseHabbiconEvent] = RoomUseHabbiconEvent;
    this.events[messageIds.events.HabbiconShopDataEvent] = HabbiconShopDataEvent;
    this.events[messageIds.events.HabbiconInfoEvent] = HabbiconInfoEvent;
    this.composers[messageIds.composers.WithdrawItemsFromChestMessageComposer] = WithdrawItemsFromChestMessageComposer;
    this.composers[messageIds.composers.WithdrawCoinsFromChestMessageComposer] = WithdrawCoinsFromChestMessageComposer;
    this.composers[messageIds.composers.WithdrawAllFromChestMessageComposer] = WithdrawAllFromChestMessageComposer;
    this.composers[messageIds.composers.StartAddingToChestMessageComposer] = StartAddingToChestMessageComposer;
    this.composers[messageIds.composers.OpenChestAndGetContentsMessageComposer] =
      OpenChestAndGetContentsMessageComposer;
    this.composers[messageIds.composers.CloseChestMessageComposer] = CloseChestMessageComposer;
    this.composers[messageIds.composers.SetChestOptionsMessageComposer] = SetChestOptionsMessageComposer;
    this.composers[messageIds.composers.LockAllChestsMessageComposer] = LockAllChestsMessageComposer;
    this.composers[messageIds.composers.UpgradeChestMessageComposer] = UpgradeChestMessageComposer;
    this.composers[messageIds.composers.SetChestPreferencesMessageComposer] = SetChestPreferencesMessageComposer;
    this.composers[messageIds.composers.SetChestNotificationPreferencesMessageComposer] =
      SetChestNotificationPreferencesMessageComposer;
    this.composers[messageIds.composers.WiredTradeAddDeleteItemsMessageComposer] =
      WiredTradeAddDeleteItemsMessageComposer;
    this.composers[messageIds.composers.WiredTradeConfirmMessageComposer] = WiredTradeConfirmMessageComposer;
    this.composers[messageIds.composers.WiredTradeCancelMessageComposer] = WiredTradeCancelMessageComposer;
    this.composers[messageIds.composers.WiredTransactionGetChestLogsMessageComposer] =
      WiredTransactionGetChestLogsMessageComposer;
    this.composers[messageIds.composers.WiredTransactionGetRoomLogsMessageComposer] =
      WiredTransactionGetRoomLogsMessageComposer;
    this.composers[messageIds.composers.WiredTransactionGetLogDetailsMessageComposer] =
      WiredTransactionGetLogDetailsMessageComposer;
    this.composers[messageIds.composers.WiredContextMenuOptionSelectedMessageComposer] =
      WiredContextMenuOptionSelectedMessageComposer;
    this.composers[messageIds.composers.SetKeyboardLayoutMessageComposer] = SetKeyboardLayoutMessageComposer;
    this.composers[messageIds.composers.WiredUiGetConfigurationMessageComposer] =
      WiredUiGetConfigurationMessageComposer;
    this.composers[messageIds.composers.WiredUiSaveConfigurationMessageComposer] =
      WiredUiSaveConfigurationMessageComposer;
    this.composers[messageIds.composers.WiredUiGetDataMessageComposer] = WiredUiGetDataMessageComposer;
    this.composers[messageIds.composers.WiredUiInputMessageComposer] = WiredUiInputMessageComposer;
    this.composers[messageIds.composers.WiredCinematicSkipMessageComposer] = WiredCinematicSkipMessageComposer;
    this.composers[messageIds.composers.WiredCinematicSpeechResultMessageComposer] =
      WiredCinematicSpeechResultMessageComposer;
    this.composers[messageIds.composers.WiredOpenContractMessageComposer] = WiredOpenContractMessageComposer;
    this.composers[messageIds.composers.WiredUpdateContractMessageComposer] = WiredUpdateContractMessageComposer;
    this.events[messageIds.events.OpenChestMessageEvent] = OpenChestMessageEvent;
    this.events[messageIds.events.CoinsChestContentsMessageEvent] = CoinsChestContentsMessageEvent;
    this.events[messageIds.events.ItemsChestContentsUpdatedMessageEvent] = ItemsChestContentsUpdatedMessageEvent;
    this.events[messageIds.events.ItemsChestContentsChunkMessageEvent] = ItemsChestContentsChunkMessageEvent;
    this.events[messageIds.events.UpgradeChestResultMessageEvent] = UpgradeChestResultMessageEvent;
    this.events[messageIds.events.ChestPreferencesUpdateSuccessMessageEvent] =
      ChestPreferencesUpdateSuccessMessageEvent;
    this.events[messageIds.events.WiredTradeInitiateMessageEvent] = WiredTradeInitiateMessageEvent;
    this.events[messageIds.events.WiredTradeItemsUpdateMessageEvent] = WiredTradeItemsUpdateMessageEvent;
    this.events[messageIds.events.WiredTradeCancelledMessageEvent] = WiredTradeCancelledMessageEvent;
    this.events[messageIds.events.WiredTradeCompletedMessageEvent] = WiredTradeCompletedMessageEvent;
    this.events[messageIds.events.WiredTradeTransactionNotificationMessageEvent] =
      WiredTradeTransactionNotificationMessageEvent;
    this.events[messageIds.events.WiredTransactionSuccessMessageEvent] = WiredTransactionSuccessMessageEvent;
    this.events[messageIds.events.WiredTransactionFailMessageEvent] = WiredTransactionFailMessageEvent;
    this.events[messageIds.events.WiredTransactionLogListMessageEvent] = WiredTransactionLogListMessageEvent;
    this.events[messageIds.events.WiredTransactionLogDetailsMessageEvent] = WiredTransactionLogDetailsMessageEvent;
    this.events[messageIds.events.WiredOpenContractMessageEvent] = WiredOpenContractMessageEvent;
    this.events[messageIds.events.WiredContractContentsMessageEvent] = WiredContractContentsMessageEvent;
    this.events[messageIds.events.WiredContractUpdateResultMessageEvent] = WiredContractUpdateResultMessageEvent;
    this.events[messageIds.events.WiredUserVariablesListEvent] = WiredUserVariablesListEvent;
    this.events[messageIds.events.WiredUserPermanentVariablesEvent] = WiredUserPermanentVariablesEvent;
    this.events[messageIds.events.WiredSetUserPermanentVariableResultEvent] = WiredSetUserPermanentVariableResultEvent;
    this.events[messageIds.events.WiredRoomLogsEvent] = WiredRoomLogsEvent;
    this.events[messageIds.events.WiredClickSettingsMessageEvent] = WiredClickSettingsMessageEvent;
    this.events[messageIds.events.VariableFxConfigsMessageEvent] = VariableFxConfigsMessageEvent;
    this.events[messageIds.events.VariableFxConfigsRemovedMessageEvent] = VariableFxConfigsRemovedMessageEvent;
    this.events[messageIds.events.VariableFxStatusMessageEvent] = VariableFxStatusMessageEvent;
    this.events[messageIds.events.VariableFxStatusRemovedMessageEvent] = VariableFxStatusRemovedMessageEvent;
    this.composers[messageIds.composers.SynchronizeSharedAddonsMessageComposer] =
      SynchronizeSharedAddonsMessageComposer;
    this.events[messageIds.events.WiredLinkConfigurationMessageEvent] = WiredLinkConfigurationMessageEvent;
    this.events[messageIds.events.WiredLinkOperationResultMessageEvent] = WiredLinkOperationResultMessageEvent;
    this.events[messageIds.events.WiredLinkConnectionsMessageEvent] = WiredLinkConnectionsMessageEvent;
    this.events[messageIds.events.WiredLinkConfigurationInvalidatedMessageEvent] =
      WiredLinkConfigurationInvalidatedMessageEvent;
    this.events[messageIds.events.WiredLinkOpenMessageEvent] = WiredLinkOpenMessageEvent;
    this.composers[messageIds.composers.WiredLinkGetConfigurationMessageComposer] =
      WiredLinkGetConfigurationMessageComposer;
    this.composers[messageIds.composers.WiredLinkSaveConfigurationMessageComposer] =
      WiredLinkSaveConfigurationMessageComposer;
    this.composers[messageIds.composers.WiredLinkCreateNetworkMessageComposer] = WiredLinkCreateNetworkMessageComposer;
    this.composers[messageIds.composers.WiredLinkRenameNetworkMessageComposer] = WiredLinkRenameNetworkMessageComposer;
    this.composers[messageIds.composers.WiredLinkDeleteNetworkMessageComposer] = WiredLinkDeleteNetworkMessageComposer;
    this.composers[messageIds.composers.WiredLinkGetConnectionsMessageComposer] =
      WiredLinkGetConnectionsMessageComposer;
    this.events[messageIds.events.WiredFurniTransparencyMessageEvent] = WiredFurniTransparencyMessageEvent;
    this.events[messageIds.events.WiredFurniHighlightMessageEvent] = WiredFurniHighlightMessageEvent;
    this.events[messageIds.events.WiredFurniVisualizationStateMessageEvent] = WiredFurniVisualizationStateMessageEvent;
    this.events[messageIds.events.WiredUserTransparencyMessageEvent] = WiredUserTransparencyMessageEvent;
    this.events[messageIds.events.WiredUserHighlightMessageEvent] = WiredUserHighlightMessageEvent;
    this.events[messageIds.events.WiredUserVisualizationStateMessageEvent] = WiredUserVisualizationStateMessageEvent;
    this.events[messageIds.events.WiredFurniContextMenuMessageEvent] = WiredFurniContextMenuMessageEvent;
    this.events[messageIds.events.PlaySoundSampleMessageEvent] = PlaySoundSampleMessageEvent;
    this.events[messageIds.events.WiredUiOpenConfigurationMessageEvent] = WiredUiOpenConfigurationMessageEvent;
    this.events[messageIds.events.WiredUiConfigurationMessageEvent] = WiredUiConfigurationMessageEvent;
    this.events[messageIds.events.WiredUiSaveConfigurationResultMessageEvent] =
      WiredUiSaveConfigurationResultMessageEvent;
    this.events[messageIds.events.WiredUiShowMessageEvent] = WiredUiShowMessageEvent;
    this.events[messageIds.events.WiredUiHideMessageEvent] = WiredUiHideMessageEvent;
    this.events[messageIds.events.WiredUiInputResultMessageEvent] = WiredUiInputResultMessageEvent;
    this.events[messageIds.events.WiredCinematicOperationsMessageEvent] = WiredCinematicOperationsMessageEvent;
    this.events[messageIds.events.FurnitureLabelsAndRegionsMessageEvent] = FurnitureLabelsAndRegionsMessageEvent;
    this.events[messageIds.events.FurnitureLabelsAndRegionsUpdateMessageEvent] =
      FurnitureLabelsAndRegionsUpdateMessageEvent;
    this.events[messageIds.events.VariableLeaderboardSnapshotMessageEvent] = VariableLeaderboardSnapshotMessageEvent;
    this.events[messageIds.events.VariableLeaderboardChunkUpdateMessageEvent] =
      VariableLeaderboardChunkUpdateMessageEvent;
    this.composers[messageIds.composers.SetFurnitureRegionDataMessageComposer] = SetFurnitureRegionDataMessageComposer;
    this.composers[messageIds.composers.SetFurnitureLabelDataMessageComposer] = SetFurnitureLabelDataMessageComposer;
    this.composers[messageIds.composers.SetFurnitureLabelSettingsMessageComposer] =
      SetFurnitureLabelSettingsMessageComposer;
    this.composers[messageIds.composers.VariableLeaderboardReplaceSubscriptionMessageComposer] =
      VariableLeaderboardReplaceSubscriptionMessageComposer;
    this.composers[messageIds.composers.SelfDonateItemMessageComposer] = SelfDonateItemMessageComposer;
    this.events[messageIds.events.SelfDonationResultMessageEvent] = SelfDonationResultMessageEvent;
    this.events[messageIds.events.YouArePlayingGameMessageEvent] = YouArePlayingGameMessageEvent;
    this.events[messageIds.events.GamePlayerValueMessageEvent] = GamePlayerValueMessageEvent;
    this.events[messageIds.events.Game2FullGameStatusMessageEvent] = Game2FullGameStatusMessageEvent;
    this.events[messageIds.events.Game2GameStatusMessageEvent] = Game2GameStatusMessageEvent;
    this.events[messageIds.events.Game2GameDirectoryStatusMessageEvent] = Game2GameDirectoryStatusMessageEvent;
    this.events[messageIds.events.Game2EnterArenaFailedMessageEvent] = Game2EnterArenaFailedMessageEvent;
    this.events[messageIds.events.Game2GameRejoinMessageEvent] = Game2GameRejoinMessageEvent;
    this.events[messageIds.events.Game2PlayerExitedGameArenaMessageEvent] = Game2PlayerExitedGameArenaMessageEvent;
    this.events[messageIds.events.Game2StartingGameFailedMessageEvent] = Game2StartingGameFailedMessageEvent;
    this.events[messageIds.events.Game2JoiningGameFailedMessageEvent] = Game2JoiningGameFailedMessageEvent;
    this.events[messageIds.events.Game2InArenaQueueMessageEvent] = Game2InArenaQueueMessageEvent;
    this.events[messageIds.events.Game2StageStillLoadingMessageEvent] = Game2StageStillLoadingMessageEvent;
    this.events[messageIds.events.Game2GameNotFoundMessageEvent] = Game2GameNotFoundMessageEvent;
    this.events[messageIds.events.Game2GameChatFromPlayerMessageEvent] = Game2GameChatFromPlayerMessageEvent;
    this.events[messageIds.events.Game2EnterArenaMessageEvent] = Game2EnterArenaMessageEvent;
    this.events[messageIds.events.Game2ArenaEnteredMessageEvent] = Game2ArenaEnteredMessageEvent;
    this.events[messageIds.events.Game2StageLoadMessageEvent] = Game2StageLoadMessageEvent;
    this.events[messageIds.events.Game2StageStartingMessageEvent] = Game2StageStartingMessageEvent;
    this.events[messageIds.events.Game2StageRunningMessageEvent] = Game2StageRunningMessageEvent;
    this.events[messageIds.events.Game2StageEndingMessageEvent] = Game2StageEndingMessageEvent;
    this.events[messageIds.events.Game2GameEndingMessageEvent] = Game2GameEndingMessageEvent;
    this.events[messageIds.events.Game2GameCreatedMessageEvent] = Game2GameCreatedMessageEvent;
    this.events[messageIds.events.Game2GameLongDataMessageEvent] = Game2GameLongDataMessageEvent;
    this.events[messageIds.events.Game2UserJoinedGameMessageEvent] = Game2UserJoinedGameMessageEvent;
    this.events[messageIds.events.Game2UserLeftGameMessageEvent] = Game2UserLeftGameMessageEvent;
    this.events[messageIds.events.Game2GameCancelledMessageEvent] = Game2GameCancelledMessageEvent;
    this.events[messageIds.events.Game2GameStartedMessageEvent] = Game2GameStartedMessageEvent;
    this.events[messageIds.events.Game2StartCounterMessageEvent] = Game2StartCounterMessageEvent;
    this.events[messageIds.events.Game2StopCounterMessageEvent] = Game2StopCounterMessageEvent;
    this.events[messageIds.events.Game2AccountGameStatusMessageEvent] = Game2AccountGameStatusMessageEvent;
    this.events[messageIds.events.Game2PlayerRematchesMessageEvent] = Game2PlayerRematchesMessageEvent;
    this.events[messageIds.events.Game2UserBlockedMessageEvent] = Game2UserBlockedMessageEvent;
    this.composers[messageIds.composers.Game2CheckGameDirectoryStatusMessageComposer] =
      Game2CheckGameDirectoryStatusMessageComposer;
    this.composers[messageIds.composers.Game2PlayAgainMessageComposer] = Game2PlayAgainMessageComposer;
    this.composers[messageIds.composers.Game2LoadStageReadyMessageComposer] = Game2LoadStageReadyMessageComposer;
    this.composers[messageIds.composers.Game2RequestFullStatusUpdateMessageComposer] =
      Game2RequestFullStatusUpdateMessageComposer;
    this.composers[messageIds.composers.Game2GameChatMessageComposer] = Game2GameChatMessageComposer;
    this.composers[messageIds.composers.Game2ExitGameMessageComposer] = Game2ExitGameMessageComposer;
    this.composers[messageIds.composers.Game2LeaveGameMessageComposer] = Game2LeaveGameMessageComposer;
    this.composers[messageIds.composers.Game2StartSnowWarMessageComposer] = Game2StartSnowWarMessageComposer;
    this.composers[messageIds.composers.Game2SetUserMoveTargetMessageComposer] = Game2SetUserMoveTargetMessageComposer;
    this.composers[messageIds.composers.Game2ThrowSnowballAtHumanMessageComposer] =
      Game2ThrowSnowballAtHumanMessageComposer;
    this.composers[messageIds.composers.Game2ThrowSnowballAtPositionMessageComposer] =
      Game2ThrowSnowballAtPositionMessageComposer;
    this.composers[messageIds.composers.Game2MakeSnowballMessageComposer] = Game2MakeSnowballMessageComposer;
    this.composers[messageIds.composers.Game2QuickJoinGameMessageComposer] = Game2QuickJoinGameMessageComposer;
    this.composers[messageIds.composers.Game2GetAccountGameStatusMessageComposer] =
      Game2GetAccountGameStatusMessageComposer;
    this.composers[messageIds.composers.Game2GetTotalLeaderboardComposer] = Game2GetTotalLeaderboardComposer;
    this.composers[messageIds.composers.Game2GetFriendsLeaderboardComposer] = Game2GetFriendsLeaderboardComposer;
    this.composers[messageIds.composers.Game2GetWeeklyLeaderboardComposer] = Game2GetWeeklyLeaderboardComposer;
    this.composers[messageIds.composers.Game2GetWeeklyFriendsLeaderboardComposer] =
      Game2GetWeeklyFriendsLeaderboardComposer;
    this.composers[messageIds.composers.GetFriendsWeeklyCompetitiveLeaderboardComposer] =
      GetFriendsWeeklyCompetitiveLeaderboardComposer;
    this.composers[messageIds.composers.GetWeeklyCompetitiveLeaderboardComposer] =
      GetWeeklyCompetitiveLeaderboardComposer;
    this.composers[messageIds.composers.GetWeeklyGameRewardComposer] = GetWeeklyGameRewardComposer;
    this.composers[messageIds.composers.GetWeeklyGameRewardWinnersComposer] = GetWeeklyGameRewardWinnersComposer;
    this.composers[messageIds.composers.Game2GetWeeklyGroupLeaderboardComposer] =
      Game2GetWeeklyGroupLeaderboardComposer;
    this.composers[messageIds.composers.Game2GetTotalGroupLeaderboardComposer] = Game2GetTotalGroupLeaderboardComposer;
    this.events[messageIds.events.Game2TotalLeaderboardEvent] = Game2TotalLeaderboardEvent;
    this.events[messageIds.events.Game2FriendsLeaderboardEvent] = Game2FriendsLeaderboardEvent;
    this.events[messageIds.events.Game2WeeklyLeaderboardEvent] = Game2WeeklyLeaderboardEvent;
    this.events[messageIds.events.Game2WeeklyFriendsLeaderboardEvent] = Game2WeeklyFriendsLeaderboardEvent;
    this.events[messageIds.events.WeeklyCompetitiveFriendsLeaderboardEvent] = WeeklyCompetitiveFriendsLeaderboardEvent;
    this.events[messageIds.events.WeeklyCompetitiveLeaderboardEvent] = WeeklyCompetitiveLeaderboardEvent;
    this.events[messageIds.events.WeeklyGameRewardEvent] = WeeklyGameRewardEvent;
    this.events[messageIds.events.WeeklyGameRewardWinnersEvent] = WeeklyGameRewardWinnersEvent;
    this.events[messageIds.events.Game2WeeklyGroupLeaderboardEvent] = Game2WeeklyGroupLeaderboardEvent;
    this.events[messageIds.events.Game2TotalGroupLeaderboardEvent] = Game2TotalGroupLeaderboardEvent;
    this.events[messageIds.events.MaintenanceStatusMessageEvent] = MaintenanceStatusMessageEvent;
    this.events[messageIds.events.UserGameAchievementsMessageEvent] = UserGameAchievementsMessageEvent;
    this.composers[messageIds.composers.GetUserGameAchievementsMessageComposer] =
      GetUserGameAchievementsMessageComposer;
    this.composers[messageIds.composers.GetResolutionAchievementsMessageComposer] =
      GetResolutionAchievementsMessageComposer;
    this.composers[messageIds.composers.ResetResolutionAchievementMessageComposer] =
      ResetResolutionAchievementMessageComposer;
    this.events[messageIds.events.QuestsMessageEvent] = QuestsMessageEvent;
    this.events[messageIds.events.QuestCompletedMessageEvent] = QuestCompletedMessageEvent;
    this.events[messageIds.events.QuestMessageEvent] = QuestMessageEvent;
    this.events[messageIds.events.QuestCancelledMessageEvent] = QuestCancelledMessageEvent;
    this.events[messageIds.events.QuestDailyMessageEvent] = QuestDailyMessageEvent;
    this.events[messageIds.events.SeasonalQuestsMessageEvent] = SeasonalQuestsMessageEvent;
    this.events[messageIds.events.CommunityGoalProgressMessageEvent] = CommunityGoalProgressMessageEvent;
    this.events[messageIds.events.CommunityGoalHallOfFameMessageEvent] = CommunityGoalHallOfFameMessageEvent;
    this.events[messageIds.events.EpicPopupMessageEvent] = EpicPopupMessageEvent;
    this.events[messageIds.events.ConcurrentUsersGoalProgressMessageEvent] = ConcurrentUsersGoalProgressMessageEvent;
    this.composers[messageIds.composers.GetQuestsMessageComposer] = GetQuestsMessageComposer;
    this.composers[messageIds.composers.AcceptQuestMessageComposer] = AcceptQuestMessageComposer;
    this.composers[messageIds.composers.RejectQuestMessageComposer] = RejectQuestMessageComposer;
    this.composers[messageIds.composers.OpenQuestTrackerMessageComposer] = OpenQuestTrackerMessageComposer;
    this.composers[messageIds.composers.StartCampaignMessageComposer] = StartCampaignMessageComposer;
    this.composers[messageIds.composers.GetDailyQuestMessageComposer] = GetDailyQuestMessageComposer;
    this.composers[messageIds.composers.ActivateQuestMessageComposer] = ActivateQuestMessageComposer;
    this.composers[messageIds.composers.CancelQuestMessageComposer] = CancelQuestMessageComposer;
    this.composers[messageIds.composers.GetSeasonalQuestsOnlyMessageComposer] = GetSeasonalQuestsOnlyMessageComposer;
    this.composers[messageIds.composers.FriendRequestQuestCompleteMessageComposer] =
      FriendRequestQuestCompleteMessageComposer;
    this.composers[messageIds.composers.GetCommunityGoalProgressMessageComposer] =
      GetCommunityGoalProgressMessageComposer;
    this.composers[messageIds.composers.GetCommunityGoalHallOfFameMessageComposer] =
      GetCommunityGoalHallOfFameMessageComposer;
    this.composers[messageIds.composers.GetConcurrentUsersGoalProgressMessageComposer] =
      GetConcurrentUsersGoalProgressMessageComposer;
    this.composers[messageIds.composers.GetConcurrentUsersRewardMessageComposer] =
      GetConcurrentUsersRewardMessageComposer;
    this.events[messageIds.events.CompetitionEntrySubmitResultMessageEvent] = CompetitionEntrySubmitResultMessageEvent;
    this.events[messageIds.events.CompetitionVotingInfoMessageEvent] = CompetitionVotingInfoMessageEvent;
    this.events[messageIds.events.IsUserPartOfCompetitionMessageEvent] = IsUserPartOfCompetitionMessageEvent;
    this.events[messageIds.events.CompetitionRoomsDataMessageEvent] = CompetitionRoomsDataMessageEvent;
    this.events[messageIds.events.NoOwnedRoomsAlertMessageEvent] = NoOwnedRoomsAlertMessageEvent;
    this.composers[messageIds.composers.SubmitRoomToCompetitionMessageComposer] =
      SubmitRoomToCompetitionMessageComposer;
    this.composers[messageIds.composers.RoomCompetitionInitMessageComposer] = RoomCompetitionInitMessageComposer;
    this.composers[messageIds.composers.VoteForRoomMessageComposer] = VoteForRoomMessageComposer;
    this.composers[messageIds.composers.ForwardToRandomCompetitionRoomMessageComposer] =
      ForwardToRandomCompetitionRoomMessageComposer;
    this.composers[messageIds.composers.CompetitionRoomsSearchMessageComposer] = CompetitionRoomsSearchMessageComposer;
    this.composers[messageIds.composers.ForwardToACompetitionRoomMessageComposer] =
      ForwardToACompetitionRoomMessageComposer;
    this.composers[messageIds.composers.GetIsUserPartOfCompetitionMessageComposer] =
      GetIsUserPartOfCompetitionMessageComposer;
    this.composers[messageIds.composers.ForwardToASubmittableRoomMessageComposer] =
      ForwardToASubmittableRoomMessageComposer;
    this.events[messageIds.events.SecondsUntilMessageEvent] = SecondsUntilMessageEvent;
    this.composers[messageIds.composers.GetSecondsUntilMessageComposer] = GetSecondsUntilMessageComposer;
    this.events[messageIds.events.CurrentTimingCodeMessageEvent] = CurrentTimingCodeMessageEvent;
    this.composers[messageIds.composers.GetCurrentTimingCodeMessageComposer] = GetCurrentTimingCodeMessageComposer;
    this.composers[messageIds.composers.GetCommunityGoalEarnedPrizesMessageComposer] =
      GetCommunityGoalEarnedPrizesMessageComposer;
    this.composers[messageIds.composers.RedeemCommunityGoalPrizeMessageComposer] =
      RedeemCommunityGoalPrizeMessageComposer;
    this.events[messageIds.events.CommunityGoalEarnedPrizesMessageEvent] = CommunityGoalEarnedPrizesMessageEvent;
    this.events[messageIds.events.GuideSessionAttachedMessageEvent] = GuideSessionAttachedMessageEvent;
    this.events[messageIds.events.GuideSessionStartedMessageEvent] = GuideSessionStartedMessageEvent;
    this.events[messageIds.events.GuideSessionEndedMessageEvent] = GuideSessionEndedMessageEvent;
    this.events[messageIds.events.GuideSessionDetachedMessageEvent] = GuideSessionDetachedMessageEvent;
    this.events[messageIds.events.GuideSessionErrorMessageEvent] = GuideSessionErrorMessageEvent;
    this.events[messageIds.events.GuideSessionMessageMessageEvent] = GuideSessionMessageMessageEvent;
    this.events[messageIds.events.GuideSessionRequesterRoomMessageEvent] = GuideSessionRequesterRoomMessageEvent;
    this.events[messageIds.events.GuideSessionInvitedToGuideRoomMessageEvent] =
      GuideSessionInvitedToGuideRoomMessageEvent;
    this.events[messageIds.events.GuideSessionPartnerIsTypingMessageEvent] = GuideSessionPartnerIsTypingMessageEvent;
    this.events[messageIds.events.GuideOnDutyStatusMessageEvent] = GuideOnDutyStatusMessageEvent;
    this.events[messageIds.events.GuideReportingStatusMessageEvent] = GuideReportingStatusMessageEvent;
    this.events[messageIds.events.GuideTicketCreationResultMessageEvent] = GuideTicketCreationResultMessageEvent;
    this.events[messageIds.events.GuideTicketResolutionMessageEvent] = GuideTicketResolutionMessageEvent;
    this.composers[messageIds.composers.GuideSessionCreateMessageComposer] = GuideSessionCreateMessageComposer;
    this.composers[messageIds.composers.GuideSessionGuideDecidesMessageComposer] =
      GuideSessionGuideDecidesMessageComposer;
    this.composers[messageIds.composers.GuideSessionRequesterCancelsMessageComposer] =
      GuideSessionRequesterCancelsMessageComposer;
    this.composers[messageIds.composers.GuideSessionResolvedMessageComposer] = GuideSessionResolvedMessageComposer;
    this.composers[messageIds.composers.GuideSessionFeedbackMessageComposer] = GuideSessionFeedbackMessageComposer;
    this.composers[messageIds.composers.GuideSessionOnDutyUpdateMessageComposer] =
      GuideSessionOnDutyUpdateMessageComposer;
    this.composers[messageIds.composers.GuideSessionMessageMessageComposer] = GuideSessionMessageMessageComposer;
    this.composers[messageIds.composers.GuideSessionGetRequesterRoomMessageComposer] =
      GuideSessionGetRequesterRoomMessageComposer;
    this.composers[messageIds.composers.GuideSessionReportMessageComposer] = GuideSessionReportMessageComposer;
    this.composers[messageIds.composers.GuideSessionInviteRequesterMessageComposer] =
      GuideSessionInviteRequesterMessageComposer;
    this.composers[messageIds.composers.GuideSessionIsTypingMessageComposer] = GuideSessionIsTypingMessageComposer;
    this.composers[messageIds.composers.GetGuideReportingStatusMessageComposer] =
      GetGuideReportingStatusMessageComposer;
    this.events[messageIds.events.ChatReviewSessionOfferedToGuideMessageEvent] =
      ChatReviewSessionOfferedToGuideMessageEvent;
    this.events[messageIds.events.ChatReviewSessionStartedMessageEvent] = ChatReviewSessionStartedMessageEvent;
    this.events[messageIds.events.ChatReviewSessionResultsMessageEvent] = ChatReviewSessionResultsMessageEvent;
    this.events[messageIds.events.ChatReviewSessionDetachedMessageEvent] = ChatReviewSessionDetachedMessageEvent;
    this.events[messageIds.events.ChatReviewSessionVotingStatusMessageEvent] =
      ChatReviewSessionVotingStatusMessageEvent;
    this.composers[messageIds.composers.ChatReviewSessionCreateMessageComposer] =
      ChatReviewSessionCreateMessageComposer;
    this.composers[messageIds.composers.ChatReviewGuideDecidesOnOfferMessageComposer] =
      ChatReviewGuideDecidesOnOfferMessageComposer;
    this.composers[messageIds.composers.ChatReviewGuideVoteMessageComposer] = ChatReviewGuideVoteMessageComposer;
    this.composers[messageIds.composers.ChatReviewGuideDetachedMessageComposer] =
      ChatReviewGuideDetachedMessageComposer;
    this.events[messageIds.events.ClaimProductResultMessageEvent] = ClaimProductResultMessageEvent;
    this.events[messageIds.events.HasClaimedProductResponseMessageEvent] = HasClaimedProductResponseMessageEvent;
    this.composers[messageIds.composers.ClaimProductMessageComposer] = ClaimProductMessageComposer;
    this.composers[messageIds.composers.HasClaimedProductMessageComposer] = HasClaimedProductMessageComposer;
    this.events[messageIds.events.TalentTrackMessageEvent] = TalentTrackMessageEvent;
    this.events[messageIds.events.TalentLevelUpMessageEvent] = TalentLevelUpMessageEvent;
    this.events[messageIds.events.TalentTrackLevelMessageEvent] = TalentTrackLevelMessageEvent;
    this.composers[messageIds.composers.GetTalentTrackMessageComposer] = GetTalentTrackMessageComposer;
    this.composers[messageIds.composers.GetTalentTrackLevelMessageComposer] = GetTalentTrackLevelMessageComposer;
    this.composers[messageIds.composers.GuideAdvertisementReadMessageComposer] = GuideAdvertisementReadMessageComposer;
    this.events[messageIds.events.PerkAllowancesMessageEvent] = PerkAllowancesMessageEvent;
    this.events[messageIds.events.CitizenshipVipOfferPromoEnabledEvent] = CitizenshipVipOfferPromoEnabledEvent;
    this.composers[messageIds.composers.GetQuizQuestionsComposer] = GetQuizQuestionsComposer;
    this.composers[messageIds.composers.PostQuizAnswersComposer] = PostQuizAnswersComposer;
    this.events[messageIds.events.QuizDataMessageEvent] = QuizDataMessageEvent;
    this.events[messageIds.events.QuizResultsMessageEvent] = QuizResultsMessageEvent;
    this.events[messageIds.events.CameraSnapshotMessageEvent] = CameraSnapshotMessageEvent;
    this.composers[messageIds.composers.RenderRoomMessageComposer] = RenderRoomMessageComposer;
    this.composers[messageIds.composers.PurchasePhotoMessageComposer] = PurchasePhotoMessageComposer;
    this.composers[messageIds.composers.PublishPhotoMessageComposer] = PublishPhotoMessageComposer;
    this.composers[messageIds.composers.RequestCameraConfigurationMessageComposer] =
      RequestCameraConfigurationMessageComposer;
    this.composers[messageIds.composers.PhotoCompetitionMessageComposer] = PhotoCompetitionMessageComposer;
    this.events[messageIds.events.CameraPurchaseOKMessageEvent] = CameraPurchaseOKMessageEvent;
    this.events[messageIds.events.CameraStorageUrlMessageEvent] = CameraStorageUrlMessageEvent;
    this.events[messageIds.events.InitCameraMessageEvent] = InitCameraMessageEvent;
    this.events[messageIds.events.CameraPublishStatusMessageEvent] = CameraPublishStatusMessageEvent;
    this.events[messageIds.events.CompetitionStatusMessageEvent] = CompetitionStatusMessageEvent;
    this.composers[messageIds.composers.RenderRoomThumbnailMessageComposer] = RenderRoomThumbnailMessageComposer;
    this.events[messageIds.events.ThumbnailStatusMessageEvent] = ThumbnailStatusMessageEvent;
    this.events[messageIds.events.CustomUserNotificationMessageEvent] = CustomUserNotificationMessageEvent;
    this.events[messageIds.events.ShowMysteryBoxWaitMessageEvent] = ShowMysteryBoxWaitMessageEvent;
    this.events[messageIds.events.CancelMysteryBoxWaitMessageEvent] = CancelMysteryBoxWaitMessageEvent;
    this.events[messageIds.events.GotMysteryBoxPrizeMessageEvent] = GotMysteryBoxPrizeMessageEvent;
    this.events[messageIds.events.MysteryBoxKeysMessageEvent] = MysteryBoxKeysMessageEvent;
    this.composers[messageIds.composers.MysteryBoxWaitingCanceledMessageComposer] =
      MysteryBoxWaitingCanceledMessageComposer;
    this.events[messageIds.events.OfferRewardDeliveredMessageEvent] = OfferRewardDeliveredMessageEvent;
    this.events[messageIds.events.FriendFurniStartConfirmationMessageEvent] = FriendFurniStartConfirmationMessageEvent;
    this.events[messageIds.events.FriendFurniCancelLockMessageEvent] = FriendFurniCancelLockMessageEvent;
    this.events[messageIds.events.FriendFurniOtherLockConfirmedMessageEvent] =
      FriendFurniOtherLockConfirmedMessageEvent;
    this.composers[messageIds.composers.FriendFurniConfirmLockMessageComposer] = FriendFurniConfirmLockMessageComposer;
    this.composers[messageIds.composers.ClientHelloMessageComposer] = ClientHelloMessageComposer;
    this.events[messageIds.events.DisconnectReasonEvent] = DisconnectReasonEvent;
    this.composers[messageIds.composers.TryPhoneNumberMessageComposer] = TryPhoneNumberMessageComposer;
    this.composers[messageIds.composers.VerifyCodeMessageComposer] = VerifyCodeMessageComposer;
    this.composers[messageIds.composers.SetPhoneNumberVerificationStatusMessageComposer] =
      SetPhoneNumberVerificationStatusMessageComposer;
    this.composers[messageIds.composers.GetGiftMessageComposer] = GetGiftMessageComposer;
    this.composers[messageIds.composers.ResetPhoneNumberStateMessageComposer] = ResetPhoneNumberStateMessageComposer;
    this.events[messageIds.events.TryPhoneNumberResultMessageEvent] = TryPhoneNumberResultMessageEvent;
    this.events[messageIds.events.TryVerificationCodeResultMessageEvent] = TryVerificationCodeResultMessageEvent;
    this.events[messageIds.events.PhoneCollectionStateMessageEvent] = PhoneCollectionStateMessageEvent;
    this.composers[messageIds.composers.NewUserExperienceGetGiftsMessageComposer] =
      NewUserExperienceGetGiftsMessageComposer;
    this.events[messageIds.events.NewUserExperienceNotCompleteEvent] = NewUserExperienceNotCompleteEvent;
    this.events[messageIds.events.NewUserExperienceGiftOfferEvent] = NewUserExperienceGiftOfferEvent;
    this.events[messageIds.events.TargetedOfferEvent] = TargetedOfferEvent;
    this.events[messageIds.events.TargetedOfferNotFoundEvent] = TargetedOfferNotFoundEvent;
    this.composers[messageIds.composers.GetNextTargetedOfferComposer] = GetNextTargetedOfferComposer;
    this.composers[messageIds.composers.PurchaseTargetedOfferComposer] = PurchaseTargetedOfferComposer;
    this.composers[messageIds.composers.SetTargetedOfferStateComposer] = SetTargetedOfferStateComposer;
    this.composers[messageIds.composers.ShopTargetedOfferViewedComposer] = ShopTargetedOfferViewedComposer;
    this.composers[messageIds.composers.GetTargetedOfferComposer] = GetTargetedOfferComposer;
    this.events[messageIds.events.ElementPointerMessageEvent] = ElementPointerMessageEvent;
    this.events[messageIds.events.InClientLinkMessageEvent] = InClientLinkMessageEvent;
    this.events[messageIds.events.NoobnessLevelMessageEvent] = NoobnessLevelMessageEvent;
    this.composers[messageIds.composers.NewUserExperienceScriptProceedComposer] =
      NewUserExperienceScriptProceedComposer;
    this.composers[messageIds.composers.GetForumStatsMessageComposer] = GetForumStatsMessageComposer;
    this.composers[messageIds.composers.GetThreadsMessageComposer] = GetThreadsMessageComposer;
    this.composers[messageIds.composers.GetMessagesMessageComposer] = GetMessagesMessageComposer;
    this.composers[messageIds.composers.UpdateForumReadMarkerMessageComposer] = UpdateForumReadMarkerMessageComposer;
    this.composers[messageIds.composers.GetThreadMessageComposer] = GetThreadMessageComposer;
    this.composers[messageIds.composers.GetForumsListMessageComposer] = GetForumsListMessageComposer;
    this.composers[messageIds.composers.UpdateForumSettingsMessageComposer] = UpdateForumSettingsMessageComposer;
    this.composers[messageIds.composers.GetUnreadForumsCountMessageComposer] = GetUnreadForumsCountMessageComposer;
    this.composers[messageIds.composers.PostMessageMessageComposer] = PostMessageMessageComposer;
    this.composers[messageIds.composers.ModerateThreadMessageComposer] = ModerateThreadMessageComposer;
    this.composers[messageIds.composers.ModerateMessageMessageComposer] = ModerateMessageMessageComposer;
    this.composers[messageIds.composers.CallForHelpFromForumThreadMessageComposer] =
      CallForHelpFromForumThreadMessageComposer;
    this.composers[messageIds.composers.CallForHelpFromForumMessageMessageComposer] =
      CallForHelpFromForumMessageMessageComposer;
    this.composers[messageIds.composers.UpdateThreadMessageComposer] = UpdateThreadMessageComposer;
    this.events[messageIds.events.ForumDataMessageEvent] = ForumDataMessageEvent;
    this.events[messageIds.events.ForumThreadsMessageEvent] = ForumThreadsMessageEvent;
    this.events[messageIds.events.ThreadMessagesMessageEvent] = ThreadMessagesMessageEvent;
    this.events[messageIds.events.UpdateThreadMessageEvent] = UpdateThreadMessageEvent;
    this.events[messageIds.events.UpdateMessageMessageEvent] = UpdateMessageMessageEvent;
    this.events[messageIds.events.ForumsListMessageEvent] = ForumsListMessageEvent;
    this.events[messageIds.events.UnreadForumsCountMessageEvent] = UnreadForumsCountMessageEvent;
    this.events[messageIds.events.PostThreadMessageEvent] = PostThreadMessageEvent;
    this.events[messageIds.events.PostMessageMessageEvent] = PostMessageMessageEvent;
    this.composers[messageIds.composers.RoomUsersClassificationMessageComposer] =
      RoomUsersClassificationMessageComposer;
    this.composers[messageIds.composers.PeerUsersClassificationMessageComposer] =
      PeerUsersClassificationMessageComposer;
    this.events[messageIds.events.UserClassificationMessageEvent] = UserClassificationMessageEvent;
    this.composers[messageIds.composers.CallForHelpFromSelfieMessageComposer] = CallForHelpFromSelfieMessageComposer;
    this.composers[messageIds.composers.CallForHelpFromPhotoMessageComposer] = CallForHelpFromPhotoMessageComposer;
    this.composers[messageIds.composers.NewNavigatorInitComposer] = NewNavigatorInitComposer;
    this.composers[messageIds.composers.NewNavigatorSearchComposer] = NewNavigatorSearchComposer;
    this.composers[messageIds.composers.NavigatorAddSavedSearchComposer] = NavigatorAddSavedSearchComposer;
    this.composers[messageIds.composers.NavigatorDeleteSavedSearchComposer] = NavigatorDeleteSavedSearchComposer;
    this.composers[messageIds.composers.NavigatorAddCollapsedCategoryMessageComposer] =
      NavigatorAddCollapsedCategoryMessageComposer;
    this.composers[messageIds.composers.NavigatorRemoveCollapsedCategoryMessageComposer] =
      NavigatorRemoveCollapsedCategoryMessageComposer;
    this.composers[messageIds.composers.NavigatorSetSearchCodeViewModeMessageComposer] =
      NavigatorSetSearchCodeViewModeMessageComposer;
    this.events[messageIds.events.NavigatorMetaDataEvent] = NavigatorMetaDataEvent;
    this.events[messageIds.events.NavigatorSearchResultBlocksEvent] = NavigatorSearchResultBlocksEvent;
    this.events[messageIds.events.NavigatorLiftedRoomsEvent] = NavigatorLiftedRoomsEvent;
    this.events[messageIds.events.NewNavigatorPreferencesEvent] = NewNavigatorPreferencesEvent;
    this.events[messageIds.events.NavigatorSavedSearchesEvent] = NavigatorSavedSearchesEvent;
    this.events[messageIds.events.NavigatorCollapsedCategoriesMessageEvent] = NavigatorCollapsedCategoriesMessageEvent;
    this.events[messageIds.events.DailyTasksActiveListMessageEvent] = DailyTasksActiveListMessageEvent;
    this.events[messageIds.events.DailyTasksTaskUpdateMessageEvent] = DailyTasksTaskUpdateMessageEvent;
    this.events[messageIds.events.DailyTasksTasksAddedMessageEvent] = DailyTasksTasksAddedMessageEvent;
    this.composers[messageIds.composers.GetDailyTasksComposer] = GetDailyTasksComposer;
    this.composers[messageIds.composers.ClaimDailyTaskComposer] = ClaimDailyTaskComposer;
    this.events[messageIds.events.RewardTracksMessageEvent] = RewardTracksMessageEvent;
    this.events[messageIds.events.RewardTrackClaimResultMessageEvent] = RewardTrackClaimResultMessageEvent;
    this.events[messageIds.events.RewardTrackProgressMessageEvent] = RewardTrackProgressMessageEvent;
    this.events[messageIds.events.RewardTrackPremiumPurchaseResultMessageEvent] =
      RewardTrackPremiumPurchaseResultMessageEvent;
    this.composers[messageIds.composers.ClaimRewardTrackPrizeMessageComposer] = ClaimRewardTrackPrizeMessageComposer;
    this.composers[messageIds.composers.PurchaseRewardTrackPremiumMessageComposer] =
      PurchaseRewardTrackPremiumMessageComposer;
    this.composers[messageIds.composers.GetCraftableProductsComposer] = GetCraftableProductsComposer;
    this.composers[messageIds.composers.GetCraftingRecipeComposer] = GetCraftingRecipeComposer;
    this.composers[messageIds.composers.CraftComposer] = CraftComposer;
    this.composers[messageIds.composers.CraftSecretComposer] = CraftSecretComposer;
    this.composers[messageIds.composers.GetCraftingRecipesAvailableComposer] = GetCraftingRecipesAvailableComposer;
    this.events[messageIds.events.CraftableProductsMessageEvent] = CraftableProductsMessageEvent;
    this.events[messageIds.events.CraftingRecipeMessageEvent] = CraftingRecipeMessageEvent;
    this.events[messageIds.events.CraftingResultMessageEvent] = CraftingResultMessageEvent;
    this.events[messageIds.events.CraftingRecipesAvailableMessageEvent] = CraftingRecipesAvailableMessageEvent;
    this.composers[messageIds.composers.OpenCampaignCalendarDoorComposer] = OpenCampaignCalendarDoorComposer;
    this.composers[messageIds.composers.OpenCampaignCalendarDoorAsStaffComposer] =
      OpenCampaignCalendarDoorAsStaffComposer;
    this.events[messageIds.events.CampaignCalendarDataMessageEvent] = CampaignCalendarDataMessageEvent;
    this.events[messageIds.events.CampaignCalendarDoorOpenedMessageEvent] = CampaignCalendarDoorOpenedMessageEvent;
    this.composers[messageIds.composers.IncomeRewardStatusMessageComposer] = IncomeRewardStatusMessageComposer;
    this.composers[messageIds.composers.IncomeRewardClaimMessageComposer] = IncomeRewardClaimMessageComposer;
    this.events[messageIds.events.IncomeRewardStatusMessageEvent] = IncomeRewardStatusMessageEvent;
    this.events[messageIds.events.IncomeRewardClaimResponseMessageEvent] = IncomeRewardClaimResponseMessageEvent;
    this.events[messageIds.events.IncomeRewardNotificationMessageEvent] = IncomeRewardNotificationMessageEvent;
    this.composers[messageIds.composers.CreditVaultStatusMessageComposer] = CreditVaultStatusMessageComposer;
    this.composers[messageIds.composers.WithdrawCreditVaultMessageComposer] = WithdrawCreditVaultMessageComposer;
    this.events[messageIds.events.CreditVaultStatusMessageEvent] = CreditVaultStatusMessageEvent;
    this.composers[messageIds.composers.GetCollectibleMintableItemTypesMessageComposer] =
      GetCollectibleMintableItemTypesMessageComposer;
    this.composers[messageIds.composers.MintItemMessageComposer] = MintItemMessageComposer;
    this.composers[messageIds.composers.GetCollectibleMintTokensMessageComposer] =
      GetCollectibleMintTokensMessageComposer;
    this.composers[messageIds.composers.GetCollectibleWalletAddressesMessageComposer] =
      GetCollectibleWalletAddressesMessageComposer;
    this.composers[messageIds.composers.GetCollectibleMintingEnabledMessageComposer] =
      GetCollectibleMintingEnabledMessageComposer;
    this.composers[messageIds.composers.PurchaseMintTokenMessageComposer] = PurchaseMintTokenMessageComposer;
    this.composers[messageIds.composers.GetMintTokenOffersMessageComposer] = GetMintTokenOffersMessageComposer;
    this.composers[messageIds.composers.GetNftCollectionsMessageComposer] = GetNftCollectionsMessageComposer;
    this.composers[messageIds.composers.GetCollectorScoreMessageComposer] = GetCollectorScoreMessageComposer;
    this.composers[messageIds.composers.NftCollectiblesClaimBonusItemMessageComposer] =
      NftCollectiblesClaimBonusItemMessageComposer;
    this.composers[messageIds.composers.NftCollectiblesClaimRewardItemMessageComposer] =
      NftCollectiblesClaimRewardItemMessageComposer;
    this.composers[messageIds.composers.NftTransferAssetsMessageComposer] = NftTransferAssetsMessageComposer;
    this.composers[messageIds.composers.GetNftTransferFeeMessageComposer] = GetNftTransferFeeMessageComposer;
    this.composers[messageIds.composers.SilverFeeMessageComposer] = SilverFeeMessageComposer;
    this.composers[messageIds.composers.AddNftToTradeComposer] = AddNftToTradeComposer;
    this.composers[messageIds.composers.RemoveNftFromTradeComposer] = RemoveNftFromTradeComposer;
    this.composers[messageIds.composers.GetNftTradeInventoryComposer] = GetNftTradeInventoryComposer;
    this.composers[messageIds.composers.GetNftStoreOffersMessageComposer] = GetNftStoreOffersMessageComposer;
    this.composers[messageIds.composers.NftStorePurchaseMessageComposer] = NftStorePurchaseMessageComposer;
    this.composers[messageIds.composers.GetNftClaimsMessageComposer] = GetNftClaimsMessageComposer;
    this.composers[messageIds.composers.ClaimNftClaimsMessageComposer] = ClaimNftClaimsMessageComposer;
    this.composers[messageIds.composers.RedeemNftLootBoxMessageComposer] = RedeemNftLootBoxMessageComposer;
    this.events[messageIds.events.CollectableMintableItemTypesMessageEvent] = CollectableMintableItemTypesMessageEvent;
    this.events[messageIds.events.CollectibleMintableItemResultMessageEvent] =
      CollectibleMintableItemResultMessageEvent;
    this.events[messageIds.events.CollectibleMintTokenCountMessageEvent] = CollectibleMintTokenCountMessageEvent;
    this.events[messageIds.events.CollectibleWalletAddressesMessageEvent] = CollectibleWalletAddressesMessageEvent;
    this.events[messageIds.events.CollectibleMintingEnabledMessageEvent] = CollectibleMintingEnabledMessageEvent;
    this.events[messageIds.events.SilverBalanceMessageEvent] = SilverBalanceMessageEvent;
    this.events[messageIds.events.CollectibleMintTokenOffersMessageEvent] = CollectibleMintTokenOffersMessageEvent;
    this.events[messageIds.events.NftCollectionsMessageEvent] = NftCollectionsMessageEvent;
    this.events[messageIds.events.NftCollectionsScoreMessageEvent] = NftCollectionsScoreMessageEvent;
    this.events[messageIds.events.NftBonusItemClaimResultMessageEvent] = NftBonusItemClaimResultMessageEvent;
    this.events[messageIds.events.NftRewardItemClaimResultMessageEvent] = NftRewardItemClaimResultMessageEvent;
    this.events[messageIds.events.NftTransferAssetsResultMessageEvent] = NftTransferAssetsResultMessageEvent;
    this.events[messageIds.events.NftTransferFeeMessageEvent] = NftTransferFeeMessageEvent;
    this.events[messageIds.events.TradeSilverSetMessageEvent] = TradeSilverSetMessageEvent;
    this.events[messageIds.events.TradeSilverFeeMessageEvent] = TradeSilverFeeMessageEvent;
    this.events[messageIds.events.TradeNftAssetsMessageEvent] = TradeNftAssetsMessageEvent;
    this.events[messageIds.events.TradeNftAssetInventoryMessageEvent] = TradeNftAssetInventoryMessageEvent;
    this.events[messageIds.events.NftStoreOffersMessageEvent] = NftStoreOffersMessageEvent;
    this.events[messageIds.events.NftStorePurchaseMessageEvent] = NftStorePurchaseMessageEvent;
    this.events[messageIds.events.EmeraldBalanceMessageEvent] = EmeraldBalanceMessageEvent;
    this.events[messageIds.events.NftEmeraldConvertResultMessageEvent] = NftEmeraldConvertResultMessageEvent;
    this.events[messageIds.events.NftClaimsMessageEvent] = NftClaimsMessageEvent;
    this.events[messageIds.events.NftClaimResultMessageEvent] = NftClaimResultMessageEvent;
    this.events[messageIds.events.RedeemNftLootBoxResultMessageEvent] = RedeemNftLootBoxResultMessageEvent;
    this.events[messageIds.events.RedeemNftLootBoxStateMessageEvent] = RedeemNftLootBoxStateMessageEvent;
    this.events[messageIds.events.LtdRaffleEnteredMessageEvent] = LtdRaffleEnteredMessageEvent;
    this.events[messageIds.events.LtdRaffleResultMessageEvent] = LtdRaffleResultMessageEvent;
    this.composers[messageIds.composers.GetCustomFilterMessageComposer] = GetCustomFilterMessageComposer;
    this.composers[messageIds.composers.AddToCustomFilterMessageComposer] = AddToCustomFilterMessageComposer;
    this.composers[messageIds.composers.RemoveFromCustomFilterMessageComposer] = RemoveFromCustomFilterMessageComposer;
    this.events[messageIds.events.GetCustomFilterResultMessageEvent] = GetCustomFilterResultMessageEvent;
    this.events[messageIds.events.ModifyCustomFilterResultMessageEvent] = ModifyCustomFilterResultMessageEvent;
    this.composers[messageIds.composers.ClientFocusLostMessageComposer] = ClientFocusLostMessageComposer;
    this.composers[messageIds.composers.ClientFocusGainedMessageComposer] = ClientFocusGainedMessageComposer;
    // patch 065-protocol-file
    let p = globalThis.__ocProtocol;
    for (let k of ["events", "composers"]) {
      if (p?.[k] == null || typeof p[k] != "object") continue;
      let byName = new Map(Object.values(this[k]).map((c) => [c.name, c]));
      let table = {};
      for (let [n, i] of Object.entries(p[k])) {
        let c = byName.get(n);
        if (c != null && Number.isInteger(i)) table[i] = c;
      }
      this[k] = table;
    }
    // end patch 065-protocol-file
    Object.freeze(this.events);
    Object.freeze(this.composers);
    Object.freeze(this);
  }
};
