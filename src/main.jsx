import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import InstallApp from "./InstallApp.jsx";
import "./style.css";

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(error => console.error("ClassBerry offline support could not start:", error));
  });
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <>
      <InstallApp />
      <App />
    </>
  </React.StrictMode>
);