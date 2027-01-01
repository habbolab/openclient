function _i4a42c191d3adea(i, e) {
  return new Promise((t, r) => {
    e?.throwIfAborted();
    let a = setTimeout(() => {
      e?.removeEventListener("abort", cancel);
      t();
    }, i);
    function cancel() {
      clearTimeout(a);
      r(e?.reason);
    }
    __name(cancel, "cancel");
    e?.addEventListener("abort", cancel, { once: true });
  });
}
__name(_i4a42c191d3adea, "_i4a42c191d3adea");
