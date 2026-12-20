// arosearc: the only script on the site. It does one thing: the Share button.
// Pages work fully without it; the button simply stays hidden if scripts are off.
(function () {
  var MESSAGE =
    "Hey, this is a pretty cool new way of listening to personalized music I thought you might like:";

  var buttons = document.querySelectorAll("[data-share]");
  for (var i = 0; i < buttons.length; i++) {
    (function (button) {
      button.hidden = false;
      button.addEventListener("click", function () {
        // Share the plain public address of this page. location.pathname never
        // includes anything after a # sign, so a holder token is never shared.
        var url = location.origin + location.pathname;
        var full = MESSAGE + " " + url;

        if (navigator.share) {
          navigator.share({ text: MESSAGE, url: url }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(full).then(
            function () {
              var original = button.textContent;
              button.textContent = "Message copied";
              setTimeout(function () { button.textContent = original; }, 2500);
            },
            function () { window.prompt("Copy this message:", full); }
          );
        } else {
          window.prompt("Copy this message:", full);
        }
      });
    })(buttons[i]);
  }
})();
