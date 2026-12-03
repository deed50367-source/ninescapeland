import { useTranslation } from "react-i18next";
import { StableSolutionPage } from "@/pages/StableSolutionPage";
import { getRegionalInvestmentPage } from "@/config/regionalInvestmentContent";

const InvestmentOpportunity = () => {
  const { i18n } = useTranslation();
  return <StableSolutionPage {...getRegionalInvestmentPage("hub", i18n.language?.split("-")[0] || "en")} />;
};

export default InvestmentOpportunity;
