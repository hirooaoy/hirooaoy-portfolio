import PortfolioGrass from "./portfolio-grass";
import { pressInteraction, rustleInteraction } from "./portfolio-grass-interaction";
import PortfolioHome from "./portfolio-home";
import { homeInlineBioTiming, type InlineBioTiming } from "./portfolio-inline-bio-timings";
import { homeIntroCuts } from "./portfolio-intro-cuts";
import { defaultDownwardVersion } from "./portfolio-intro-letter-play";
import { homeNameEnding } from "./portfolio-intro-name-endings";

export default function PortfolioLanding({ inlineBioTiming = homeInlineBioTiming, autoPlayIntro }: {
  inlineBioTiming?: InlineBioTiming;
  autoPlayIntro?: boolean;
}) {
  return (
    <PortfolioHome
      artwork={<PortfolioGrass variant="original" eager wind interaction={rustleInteraction} clickInteraction={pressInteraction} />}
      projects={{ variant: "fan" }}
      introVersion={defaultDownwardVersion}
      introCuts={homeIntroCuts}
      nameEnding={homeNameEnding}
      inlineBioTiming={inlineBioTiming}
      autoPlayIntro={autoPlayIntro}
    />
  );
}
