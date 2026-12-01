import { StableSolutionPage } from "./StableSolutionPage";
import { getSafetyPage } from "@/config/safetyPageContent";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

export default function SafetyCertifications() {
  const { currentLang } = useLocalizedPath();
  return <StableSolutionPage {...getSafetyPage(currentLang)} />;
}