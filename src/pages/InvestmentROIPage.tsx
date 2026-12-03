import { Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { StableSolutionPage } from "@/pages/StableSolutionPage";
import { getRegionalInvestmentPage, regionalKeyFromSlug } from "@/config/regionalInvestmentContent";

const InvestmentROIPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const key = regionalKeyFromSlug(slug);
  if (!key || !slug?.startsWith("indoor-playground-investment-")) return <Navigate to="/investment-opportunity" replace />;
  return <StableSolutionPage {...getRegionalInvestmentPage(key, i18n.language?.split("-")[0] || "en")} />;
};

export default InvestmentROIPage;
