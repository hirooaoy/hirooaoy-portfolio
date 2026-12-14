export default function AboutCopy({ as: Heading = "h1", headingId, summaryOnly = false }: {
  as?: "h1" | "h2";
  headingId: string;
  summaryOnly?: boolean;
}) {
  return (
    <>
      <Heading id={headingId}>About</Heading>
      <p>
        The layers of human goals. Is it I want to learn a new language, or is it I want to feel confident on my next trip?
        Or is it to build a good habit as a new year resolution? Or is it something else?
      </p>
      {!summaryOnly && <p>
        With every simple question &quot;who are you optimizing for&quot; comes the complexity of &quot;who are all the users, and what are their goals?&quot;
        Believe me, I like designing with vibes. I&apos;m fun too, I say as a fun person. But at least in my process, I need the logical prep work to anchor my thinking and explorations. Or do I?
      </p>}
    </>
  );
}
