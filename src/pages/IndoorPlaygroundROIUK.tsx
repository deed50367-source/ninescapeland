import { useTranslation } from "react-i18next";
import { StableSolutionPage } from "@/pages/StableSolutionPage";
import { getRegionalInvestmentPage } from "@/config/regionalInvestmentContent";

const IndoorPlaygroundROIUK = () => {
  const { i18n } = useTranslation();
  return <StableSolutionPage {...getRegionalInvestmentPage("uk", i18n.language?.split("-")[0] || "en")} />;
};

export default IndoorPlaygroundROIUK;
