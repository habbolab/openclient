function _i63763d9db3e9a5(i, e) {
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
__name(_i63763d9db3e9a5, "_i63763d9db3e9a5");
