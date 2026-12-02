import { createBrowserRouter, redirect } from "react-router";
import Landing from "./pages/Landing";
import Upload from "./pages/Upload";
import Analyzing from "./pages/Analyzing";
import Results from "./pages/Results";
import Roadmap from "./pages/Roadmap";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Profile from "./pages/Profile";

function requireAuth({ request }: { request: Request }) {
  const token = localStorage.getItem("token");
  if (!token) {
    const url = new URL(request.url);
    const next = encodeURIComponent(url.pathname + url.search);
    return redirect(`/signin?next=${next}`);
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/upload",
    loader: requireAuth,
    Component: Upload,
  },
  {
    path: "/analyzing",
    loader: requireAuth,
    Component: Analyzing,
  },
  {
    path: "/results",
    loader: requireAuth,
    Component: Results,
  },
  {
    path: "/roadmap",
    loader: requireAuth,
    Component: Roadmap,
  },
  {
    path: "/signin",
    Component: SignIn,
  },
  {
    path: "/signup",
    Component: SignUp,
  },
  {
    path: "/profile",
    loader: requireAuth,
    Component: Profile,
  },
]);
