var __Azr = new Set([
  "-ticket",
  "-sso.token",
  "-username",
  "-password",
  "-web.api.support",
  "-forward.type",
  "-forward.id",
  "-friend.id",
]);
function avatarSwitchArguments(i, e) {
  let t = [];
  for (let r = 0; r + 1 < i.length; r += 2) {
    let a = i[r];
    if (!__Azr.has(a.replaceAll("_", "."))) {
      t.push(a, i[r + 1]);
    }
  }
  return [...t, "-web_api_support", "false", "-ticket", e];
}
__name(avatarSwitchArguments, "avatarSwitchArguments");
