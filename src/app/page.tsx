import dynamic from "next/dynamic";
import { Hero } from "@/components/sections/Hero";
import { TrustBar } from "@/components/sections/TrustBar";
import { LazySection } from "@/components/ui/LazySection";

const Services = dynamic(() =>
  import("@/components/sections/Services").then((m) => m.Services)
);
const GlobalPresence = dynamic(() =>
  import("@/components/sections/GlobalPresence").then((m) => m.GlobalPresence)
);
const CircularArchitecture = dynamic(() =>
  import("@/components/sections/CircularArchitecture").then((m) => m.CircularArchitecture)
);
const EnterpriseConsoleShowcase = dynamic(() =>
  import("@/components/sections/EnterpriseConsoleShowcase").then(
    (m) => m.EnterpriseConsoleShowcase
  )
);
const Features = dynamic(() =>
  import("@/components/sections/Features").then((m) => m.Features)
);
const Testimonials = dynamic(() =>
  import("@/components/sections/Testimonials").then((m) => m.Testimonials)
);
const CTABanner = dynamic(() =>
  import("@/components/sections/CTABanner").then((m) => m.CTABanner)
);

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <LazySection minHeight="600px" rootMargin="500px 0px">
        <Services />
      </LazySection>
      <LazySection minHeight="560px" rootMargin="450px 0px">
        <GlobalPresence />
      </LazySection>
      <LazySection minHeight="560px" rootMargin="450px 0px">
        <CircularArchitecture />
      </LazySection>
      <LazySection minHeight="520px" rootMargin="450px 0px">
        <EnterpriseConsoleShowcase />
      </LazySection>
      <LazySection minHeight="480px" rootMargin="450px 0px">
        <Features />
      </LazySection>
      <LazySection minHeight="420px" rootMargin="450px 0px">
        <Testimonials />
      </LazySection>
      <LazySection minHeight="260px" rootMargin="450px 0px">
        <CTABanner />
      </LazySection>
    </>
  );
}
