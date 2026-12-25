// Runs before the first paint: theme, and no landing page flash for signed-in users.
(function () {
  try {
    if (localStorage.getItem('theme') !== 'light') document.documentElement.classList.add('dark');
    var page = document.getElementById('static-page');
    if (page && location.pathname === '/' && localStorage.getItem('token')) page.remove();
  } catch (e) { /* storage blocked: the page still works */ }
})();
