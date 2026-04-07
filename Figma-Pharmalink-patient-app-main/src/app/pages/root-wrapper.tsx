import { useEffect } from "react";
import { Outlet } from "react-router";
import { AppProvider } from "../context/app-context";

export function RootWrapper() {
  // Inject viewport-fit=cover for notched mobile browsers
  useEffect(() => {
    const existingMeta = document.querySelector('meta[name="viewport"]');
    if (existingMeta) {
      const content = existingMeta.getAttribute("content") || "";
      if (!content.includes("viewport-fit=cover")) {
        existingMeta.setAttribute("content", content + ", viewport-fit=cover");
      }
    } else {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content =
        "width=device-width, initial-scale=1.0, viewport-fit=cover";
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <AppProvider>
      <div className="min-h-screen w-full bg-[#F8FFFE]">
        <Outlet />
      </div>
    </AppProvider>
  );
}
