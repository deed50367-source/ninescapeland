import { StableSolutionPage } from "./StableSolutionPage";
import { getIndonesiaRepairPage } from "@/config/indonesiaRepairContent";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

export default function IndoorPlaygroundEquipmentIndonesia() {
  const { currentLang } = useLocalizedPath();
  return <StableSolutionPage {...getIndonesiaRepairPage(currentLang)} />;
}
