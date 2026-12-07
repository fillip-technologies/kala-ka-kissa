// Load only the application needed for this URL. AdminLTE CSS never loads on the public website.
if (window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/")) {
  import("./components/admin/react/main.jsx");
} else {
  import("./publicEntry.jsx");
}
