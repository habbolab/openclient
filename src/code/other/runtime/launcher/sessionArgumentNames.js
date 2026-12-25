var sessionArgumentNames = new Set([
  "-ticket",
  "-sso.token",
  "-username",
  "-password",
  "-web.api.support",
  "-forward.type",
  "-forward.id",
  "-friend.id",
]);
function avatarSwitchArguments(startupArguments, ticket) {
  let forwardedArguments = [];
  for (let index = 0; index + 1 < startupArguments.length; index += 2) {
    let argumentName = startupArguments[index];
    if (!sessionArgumentNames.has(argumentName.replaceAll("_", "."))) {
      forwardedArguments.push(argumentName, startupArguments[index + 1]);
    }
  }
  return [...forwardedArguments, "-web_api_support", "false", "-ticket", ticket];
}
__name(avatarSwitchArguments, "avatarSwitchArguments");
