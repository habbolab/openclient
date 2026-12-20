function renderFatalError(message) {
  let elementById = document.getElementById("app") ?? document.body;
  let element = document.createElement("pre");
  element.className = "fatal-error";
  element.textContent = message;
  elementById.appendChild(element);
}
__name(renderFatalError, "renderFatalError");
main().catch((error) => {
  let detail =
    error instanceof Error
      ? `${error.message}

${error.stack ?? ""}`
      : String(error);
  renderFatalError(`HabboAir launcher failed:

${detail}`);
});
