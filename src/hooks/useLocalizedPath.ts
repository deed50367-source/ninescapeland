import { useLocation } from "react-router-dom";
import { localizedRoutePath, routeLanguage } from "@/lib/localePaths";

export const useLocalizedPath = () => {
  const { pathname } = useLocation();
  const currentLang = routeLanguage(pathname);
  const localizedPath = (path: string) => localizedRoutePath(path, currentLang);

  return { localizedPath, currentLang };
};
