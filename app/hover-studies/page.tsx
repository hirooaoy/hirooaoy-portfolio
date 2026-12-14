import type { Metadata } from "next";
import { Nothing_You_Could_Do, Reenie_Beanie } from "next/font/google";
import Link from "next/link";
import HoverScene from "./hover-scene";
import { studies } from "./studies";

const scribble = Reenie_Beanie({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-scribble" });
const pen = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-pen" });
const fonts = `${scribble.variable} ${pen.variable}`;

export const metadata: Metadata = {
  title: "Hover studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function HoverStudies({ searchParams }: { searchParams: Promise<{ design?: string | string[] }> }) {
  const { design } = await searchParams;
  const selected = studies.find(({ id }) => id === design);

  if (selected) {
    return (
      <main className={fonts}>
        <HoverScene study={selected} />
      </main>
    );
  }

  return (
    <main className={`${fonts} min-h-dvh bg-[#f7f6f2] px-5 py-10 text-neutral-900 sm:px-10 sm:py-14`}>
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-normal">Logic and Wonder</h1>
        <p className="mt-2 mb-8 text-base text-neutral-600">Hover over Logic or Wonder. Click or tap either word to hold the view.</p>
        <ul className="grid gap-5 md:grid-cols-3">
          {studies.map((study) => (
            <li key={study.id} className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <HoverScene study={study} compact />
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <h2 className="text-sm font-medium">{study.name}</h2>
                <Link
                  href={{ pathname: "/hover-studies", query: { design: study.id } }}
                  prefetch={false}
                  className="rounded-sm text-sm text-neutral-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                  aria-label={`Open ${study.name} full-screen`}
                >
                  Full screen
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
