function resolveKeyCode(keyEvent) {
  let keyCode = Math.trunc(keyEvent.keyCode || keyEvent.which || 0);
  if (keyCode > 0) return keyCode;
  let keyCodeFromKey = keyCodesByKey.get(keyEvent.key);
  if (keyCodeFromKey != null) return keyCodeFromKey;
  let keyCodeFromCode = keyCodesByCode.get(keyEvent.code);
  return keyCodeFromCode ?? 0;
}
__name(resolveKeyCode, "resolveKeyCode");
