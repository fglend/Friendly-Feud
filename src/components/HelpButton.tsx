import Link from "next/link";
import { useTranslation } from "react-i18next";

interface HelpButtonProps {
  doc: string;
  textSize?: string;
  padding?: string;
}

export default function HelpButton({ doc, textSize, padding }: HelpButtonProps) {
  const { i18n, t } = useTranslation();
  return (
    <Link href={"/docs" + `/${i18n.language}` + doc} id="helpDocsButton" target="_blank">
      <button className={`ui-btn ui-btn-ghost capitalize ${textSize ?? "text-2xl"} ${padding ?? ""}`} tabIndex={-1}>
        {t("help")}
      </button>
    </Link>
  );
}
