function isExclusiveDisplayMouseTarget(i) {
  let e = i;
  for (; e != null;) {
    if (e.usesExclusiveLauncherDisplayMouseBridge?.() === true) return true;
    let name = e.constructor?.name ?? "";
    if (name.endsWith("ChatBubble") || name.endsWith("PooledChatBubble")) return true;
    e = e.parent ?? null;
  }
  return false;
}
__name(isExclusiveDisplayMouseTarget, "isExclusiveDisplayMouseTarget");
function isDisplayObjectVisible(i) {
  return i?.visible !== false;
}
__name(isDisplayObjectVisible, "isDisplayObjectVisible");
