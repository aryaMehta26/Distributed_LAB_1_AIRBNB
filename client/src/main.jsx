import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "./index.css";
import { router } from "./app/router";
import { queryClient } from "./app/queryClient";
import { AuthProvider } from "./app/auth";

// Temporarily disable MSW to get the app working
// async function enableMocks() {
//   if (import.meta.env.DEV) {
//     const { worker } = await import("./mocks/browser");
//     await worker.start({ serviceWorker: { url: "/mockServiceWorker.js" } });
//   }
// }

// enableMocks().then(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </QueryClientProvider>
    </React.StrictMode>
  );
// });
