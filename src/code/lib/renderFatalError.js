function renderFatalError(i) {
  let e = document.getElementById("app") ?? document.body;
  let t = document.createElement("pre");
  t.className = "fatal-error";
  t.textContent = i;
  e.appendChild(t);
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
