import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { recordPageView } from "@/lib/visitAttribution";

/** Records one row per public route change for the admin Visitors tab. */
export const PageViewTracker = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    recordPageView(pathname);
  }, [pathname]);
  return null;
};
