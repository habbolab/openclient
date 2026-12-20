function isExclusiveDisplayMouseTarget(target) {
  let current = target;
  for (; current != null;) {
    if (current.usesExclusiveLauncherDisplayMouseBridge?.() === true) return true;
    let name = current.constructor?.name ?? "";
    if (name.endsWith("ChatBubble") || name.endsWith("PooledChatBubble")) return true;
    current = current.parent ?? null;
  }
  return false;
}
__name(isExclusiveDisplayMouseTarget, "isExclusiveDisplayMouseTarget");
function isDisplayObjectVisible(displayObject) {
  return displayObject?.visible !== false;
}
__name(isDisplayObjectVisible, "isDisplayObjectVisible");
