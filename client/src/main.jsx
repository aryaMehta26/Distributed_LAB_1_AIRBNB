import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "./index.css";
import { router } from "./app/router";
import { queryClient } from "./app/queryClient";
import { AuthProvider } from "./app/auth";
import { store } from "./store/store";
// MSW disabled to use real backend
// async function enableMocks() {
//   if (import.meta.env.DEV) {
//     const { worker } = await import("./mocks/browser");
//     await worker.start({ serviceWorker: { url: "/mockServiceWorker.js" } });
//   }
// }

// enableMocks().then(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <RouterProvider router={router} />
            <Toaster richColors position="top-center" offset={80} />
          </AuthProvider>
        </QueryClientProvider>
      </Provider>
    </React.StrictMode>
  );
// });
