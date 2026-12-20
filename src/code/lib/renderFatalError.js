function renderFatalError(i) {
  let elementById = document.getElementById("app") ?? document.body;
  let element = document.createElement("pre");
  element.className = "fatal-error";
  element.textContent = i;
  elementById.appendChild(element);
}
__name(renderFatalError, "renderFatalError");
main().catch((i) => {
  let e =
    i instanceof Error
      ? `${i.message}

${i.stack ?? ""}`
      : String(i);
  renderFatalError(`HabboAir launcher failed:

${e}`);
});
