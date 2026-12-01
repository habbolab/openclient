// patch 056-neutral-bundle-names
var notificationsBundleUrl = new URL("./bundles/notifications-com.hab", import.meta.url).toString();
var notificationsBundle = createAssetLibraryHandle("HabboNotificationsCom", notificationsBundleUrl);
function getNotificationsAssetLibrary() {
  return notificationsBundle.get();
}
__name(getNotificationsAssetLibrary, "getNotificationsAssetLibrary");
