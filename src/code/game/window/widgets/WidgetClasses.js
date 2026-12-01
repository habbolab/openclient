var WidgetClasses = class WidgetClasses {
  static {
    __name(this, "WidgetClasses");
  }
  static WIDGET_CLASSES = new Map([
    [AvatarImageWidget.TYPE, AvatarImageWidget],
    [BadgeImageWidget.TYPE, BadgeImageWidget],
    [BalloonWidget.TYPE, BalloonWidget],
    [ChestItemGridOverlayWidget.TYPE, ChestItemGridOverlayWidget],
    [CountdownWidget.TYPE, CountdownWidget],
    [FurnitureImageWidget.TYPE, FurnitureImageWidget],
    [HoverBitmapWidget.TYPE, HoverBitmapWidget],
    [IlluminaBorderWidget.TYPE, IlluminaBorderWidget],
    [IlluminaChatBubbleWidget.TYPE, IlluminaChatBubbleWidget],
    [IlluminaInputWidget.TYPE, IlluminaInputWidget],
    [LimitedItemGridOverlayWidget.TYPE, LimitedItemGridOverlayWidget],
    [LimitedItemPreviewOverlayWidget.TYPE, LimitedItemPreviewOverlayWidget],
    [LimitedItemSupplyLeftOverlayWidget.TYPE, LimitedItemSupplyLeftOverlayWidget],
    [PetImageWidget.TYPE, PetImageWidget],
    [PixelLimitWidget.TYPE, PixelLimitWidget],
    [ProductImageWidget.TYPE, ProductImageWidget],
    [ProgressIndicatorWidget.TYPE, ProgressIndicatorWidget],
    [ProductIconWidget.TYPE, ProductIconWidget],
    [RarityItemGridOverlayWidget.TYPE, RarityItemGridOverlayWidget],
    [RarityItemPreviewOverlayWidget.TYPE, RarityItemPreviewOverlayWidget],
    [RoomPreviewerWidget.TYPE, RoomPreviewerWidget],
    [RoomThumbnailWidget.TYPE, RoomThumbnailWidget],
    [RoomUserCountWidget.TYPE, RoomUserCountWidget],
    [RunningNumberWidget.TYPE, RunningNumberWidget],
    [SeparatorWidget.TYPE, SeparatorWidget],
    [UpdatingTimeStampWidget.TYPE, UpdatingTimeStampWidget],
  ]);
  static WIDGET_TYPES = Array.from(WidgetClasses.WIDGET_CLASSES.keys()).sort();
};
