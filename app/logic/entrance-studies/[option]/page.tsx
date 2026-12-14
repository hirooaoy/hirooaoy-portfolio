import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PortfolioHome from "../../../components/portfolio-home";
import LogicScreen from "../../logic-screen";
import { detailedPencilOptions, earlierOptions, earlierPencilIds, homepageScribbleOptions, pencilOptions, pencilOutlineOptions, scratchOptions } from "../entrance-options";
import EntrancePreviewScreen, { ScratchPreviewScreen } from "../entrance-preview";

export const metadata: Metadata = {
  title: "About entrance preview · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function EntrancePreview({ params, searchParams }: {
  params: Promise<{ option: string }>;
  searchParams: Promise<{ still?: string; from?: string }>;
}) {
  const [{ option }, { still, from }] = await Promise.all([params, searchParams]);
  const pencilOption = option === "pencil-caption-first" ? "pencil-caption-last" : option;
  const pencil = [...pencilOutlineOptions, ...detailedPencilOptions, ...pencilOptions].find(({ id }) => id === pencilOption)?.id
    ?? earlierPencilIds.find((id) => id === pencilOption);
  if (pencil) {
    return from === "home"
      ? <PortfolioHome logicHref={`/logic/entrance-studies/${pencil}`} />
      : <LogicScreen pencilEntrance={still === "1" ? undefined : pencil} />;
  }

  const scratch = [...homepageScribbleOptions, ...scratchOptions].find(({ id }) => id === option);
  if (scratch) {
    return from === "home"
      ? <PortfolioHome logicHref={`/logic/entrance-studies/${scratch.id}`} />
      : <ScratchPreviewScreen preset={scratch.id} play={still !== "1"} />;
  }

  const entrance = earlierOptions.find(({ id }) => id === option);
  if (!entrance) notFound();

  return <EntrancePreviewScreen variant={entrance.id} play={still !== "1"} />;
}
