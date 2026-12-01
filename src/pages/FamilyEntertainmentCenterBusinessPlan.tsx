import { StableSolutionPage } from "./StableSolutionPage";
import { getFecBusinessPlan } from "@/config/fecBusinessPlan";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

const FamilyEntertainmentCenterBusinessPlan = () => {
  const { currentLang } = useLocalizedPath();
  return <StableSolutionPage {...getFecBusinessPlan(currentLang)} />;
};

export default FamilyEntertainmentCenterBusinessPlan;