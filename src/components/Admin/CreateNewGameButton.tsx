import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function CreateNewGameButton() {
  const { t } = useTranslation();
  return (
    <Link href="/new" id="createNewGameButton" target="_blank">
      <button className="ui-btn ui-btn-neutral" tabIndex={-1}>
        {t("Create New Game")}
      </button>
    </Link>
  );
}
