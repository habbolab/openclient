function replaceReasonPlaceholder(i, e) {
  return i.includes("%reason%") ? i.replace("%reason%", e) : i;
}
__name(replaceReasonPlaceholder, "replaceReasonPlaceholder");
demoIncomingMessagesSetName(replaceReasonPlaceholder, "replaceReasonPlaceholder");
