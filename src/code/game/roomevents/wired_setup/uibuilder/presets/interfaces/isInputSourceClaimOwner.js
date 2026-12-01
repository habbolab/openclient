function isInputSourceClaimOwner(i) {
  return (
    "claimedBaseSourceType" in i &&
    "claimedSourceId" in i &&
    "attachInputSourceControl" in i &&
    typeof i.attachInputSourceControl == "function" &&
    "syncClaimedSourceType" in i &&
    typeof i.syncClaimedSourceType == "function" &&
    "refreshClaimedSourceVisibility" in i &&
    typeof i.refreshClaimedSourceVisibility == "function"
  );
}
__name(isInputSourceClaimOwner, "isInputSourceClaimOwner");
