function replaceReasonPlaceholder(text, reason) {
  return text.includes("%reason%") ? text.replace("%reason%", reason) : text;
}
__name(replaceReasonPlaceholder, "replaceReasonPlaceholder");
demoIncomingMessagesSetName(replaceReasonPlaceholder, "replaceReasonPlaceholder");
