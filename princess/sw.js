// Service worker for the Princess prototype. It exists so phones can show system notifications:
// Android Chrome only shows them through a service worker, and iPhones only from a home-screen app.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
// tapping a notification brings the open screen forward (or opens the captain screen)
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ("focus" in list[i]) return list[i].focus(); }
    return self.clients.openWindow("./?area=B#captain");
  }));
});
