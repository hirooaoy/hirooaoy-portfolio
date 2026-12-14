import type { Metadata } from "next";
import {
  Caveat,
  Cedarville_Cursive,
  Covered_By_Your_Grace,
  Gloria_Hallelujah,
  Just_Another_Hand,
  Kalam,
  La_Belle_Aurore,
  Nanum_Pen_Script,
  Nothing_You_Could_Do,
  Reenie_Beanie,
} from "next/font/google";
import Link from "next/link";
import PortfolioHeadline from "../components/portfolio-headline";

const reenieBeanie = Reenie_Beanie({ weight: "400", subsets: ["latin"], preload: false });
const nothingYouCouldDo = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], preload: false });
const nanumPenScript = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false });
const caveat = Caveat({ weight: "400", subsets: ["latin"], preload: false });
const kalam = Kalam({ weight: "300", subsets: ["latin"], preload: false });
const coveredByYourGrace = Covered_By_Your_Grace({ weight: "400", subsets: ["latin"], preload: false });
const gloriaHallelujah = Gloria_Hallelujah({ weight: "400", subsets: ["latin"], preload: false });
const justAnotherHand = Just_Another_Hand({ weight: "400", subsets: ["latin"], preload: false });
const laBelleAurore = La_Belle_Aurore({ weight: "400", subsets: ["latin"], preload: false });
const cedarvilleCursive = Cedarville_Cursive({ weight: "400", subsets: ["latin"], preload: false });

const studies = [
  { id: "reenie-beanie", name: "Reenie Beanie", font: reenieBeanie },
  { id: "nothing-you-could-do", name: "Nothing You Could Do", font: nothingYouCouldDo },
  { id: "nanum-pen-script", name: "Nanum Pen Script", font: nanumPenScript },
  { id: "caveat", name: "Caveat", font: caveat },
  { id: "kalam", name: "Kalam Light", font: kalam },
  { id: "covered-by-your-grace", name: "Covered By Your Grace", font: coveredByYourGrace },
  { id: "gloria-hallelujah", name: "Gloria Hallelujah", font: gloriaHallelujah },
  { id: "just-another-hand", name: "Just Another Hand", font: justAnotherHand },
  { id: "la-belle-aurore", name: "La Belle Aurore", font: laBelleAurore },
  { id: "cedarville-cursive", name: "Cedarville Cursive", font: cedarvilleCursive },
];

export const metadata: Metadata = {
  title: "Handwriting studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function FontStudies({
  searchParams,
}: {
  searchParams: Promise<{ font?: string | string[] }>;
}) {
  const { font } = await searchParams;
  const selected = studies.find((study) => study.id === font);

  if (selected) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#f8f3e3] px-6 text-center text-black">
        <PortfolioHeadline className={`${selected.font.className} text-[clamp(1.75rem,4.2vw,2.375rem)] leading-snug`} />
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-white px-5 py-10 text-neutral-900 sm:px-10 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-7 text-2xl font-normal">Handwriting studies</h1>
        <ul className="grid gap-5 md:grid-cols-2">
          {studies.map(({ id, name, font }) => (
            <li key={id}>
              <Link
                href={{ pathname: "/font-studies", query: { font: id } }}
                prefetch={false}
                className="grid h-full grid-rows-[1fr_auto] overflow-hidden rounded-lg border border-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <span className={`${font.className} grid min-h-32 place-items-center bg-[#f8f3e3] px-5 py-5 text-center text-black`}>
                  <span className="text-balance text-[clamp(1.625rem,4vw,2rem)] leading-snug">
                    I design with Logic and Wonder
                  </span>
                </span>
                <span className="block border-t border-neutral-200 px-4 py-3 text-sm">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
