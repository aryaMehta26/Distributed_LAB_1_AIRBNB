import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/Layout/AppLayout";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import NotFound from "../pages/NotFound";

import TravelerDashboard from "../pages/Traveler/Dashboard";
import TravelerProfile from "../pages/Traveler/Profile";
import TravelerFavorites from "../pages/Traveler/Favorites";
import TravelerTrips from "../pages/Traveler/Trips";
import TravelerHistory from "../pages/Traveler/History";

import OwnerDashboard from "../pages/Owner/Dashboard";
import OwnerProfile from "../pages/Owner/Profile";
import OwnerProperties from "../pages/Owner/Properties";
import OwnerFavorites from "../pages/Owner/Favorites";
import AddProperty from "../pages/Owner/AddProperty";
import OwnerEditProperty from "../pages/Owner/EditProperty";

import PropertyList from "../pages/Properties/List";
import PropertyDetail from "../pages/Properties/Detail";
import Experiences from "../pages/Experiences/Experiences";
import Services from "../pages/Services/Services";
import TestAuth from "../pages/TestAuth";
import { RequireAuth } from "./auth";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
      { path: "test-auth", element: <TestAuth /> },

      { 
        path: "properties", 
        element: (
          <RequireAuth redirectTo="/">
            <PropertyList />
          </RequireAuth>
        ) 
      },
      { 
        path: "properties/:id", 
        element: (
          <RequireAuth redirectTo="/">
            <PropertyDetail />
          </RequireAuth>
        ) 
      },
      { path: "experiences", element: <Experiences /> },
      { path: "services", element: <Services /> },

      {
        path: "traveler",
        children: [
          { path: "dashboard", element: (
            <RequireAuth role="TRAVELER"><TravelerDashboard /></RequireAuth>
          )},
          { path: "profile", element: (
            <RequireAuth role="TRAVELER"><TravelerProfile /></RequireAuth>
          )},
          { path: "favorites", element: (
            <RequireAuth role="TRAVELER"><TravelerFavorites /></RequireAuth>
          )},
          { path: "trips", element: (
            <RequireAuth role="TRAVELER"><TravelerTrips /></RequireAuth>
          )},
          { path: "history", element: (
            <RequireAuth role="TRAVELER"><TravelerHistory /></RequireAuth>
          )},
        ],
      },
      {
        path: "owner",
        children: [
          { path: "dashboard", element: (
            <RequireAuth role="OWNER"><OwnerDashboard /></RequireAuth>
          )},
          { path: "profile", element: (
            <RequireAuth role="OWNER"><OwnerProfile /></RequireAuth>
          )},
          { path: "properties", element: (
            <RequireAuth role="OWNER"><OwnerProperties /></RequireAuth>
          )},
          { path: "favorites", element: (
            <RequireAuth role="OWNER"><OwnerFavorites /></RequireAuth>
          )},
          { path: "properties/new", element: (
            <RequireAuth role="OWNER"><AddProperty /></RequireAuth>
          )},
          { path: "properties/:id/edit", element: (
            <RequireAuth role="OWNER"><OwnerEditProperty /></RequireAuth>
          )},
        ],
      },
    ],
  },
]);
