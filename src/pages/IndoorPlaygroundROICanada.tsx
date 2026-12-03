import { useTranslation } from "react-i18next";
import { StableSolutionPage } from "@/pages/StableSolutionPage";
import { getRegionalInvestmentPage } from "@/config/regionalInvestmentContent";

const IndoorPlaygroundROICanada = () => {
  const { i18n } = useTranslation();
  return <StableSolutionPage {...getRegionalInvestmentPage("canada", i18n.language?.split("-")[0] || "en")} />;
};

export default IndoorPlaygroundROICanada;
