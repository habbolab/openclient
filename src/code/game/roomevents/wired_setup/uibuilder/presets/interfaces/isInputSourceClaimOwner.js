function isInputSourceClaimOwner(owner) {
  return (
    "claimedBaseSourceType" in owner &&
    "claimedSourceId" in owner &&
    "attachInputSourceControl" in owner &&
    typeof owner.attachInputSourceControl == "function" &&
    "syncClaimedSourceType" in owner &&
    typeof owner.syncClaimedSourceType == "function" &&
    "refreshClaimedSourceVisibility" in owner &&
    typeof owner.refreshClaimedSourceVisibility == "function"
  );
}
__name(isInputSourceClaimOwner, "isInputSourceClaimOwner");
