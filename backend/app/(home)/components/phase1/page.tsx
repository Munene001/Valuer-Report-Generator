import Step from "../step";

export default function Phase1() {
  return (
    <div className="mb-16">
      {/* Phase Header */}
      <div className="flex items-center justify-center">
        <div className="bg-gradient-to-r from-magenta to-magentaDark text-white px-5 py-1.5 rounded-full text-[25px] font-semibold mb-3">
          Phase 1: Field Work - Capture On Site
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Connecting Line - Centered */}

        {/* Timeline Numbers - Centered under line */}
        <div className="grid md:grid-cols-2 justify-center gap-24 mb-10 relative">
          {/* Background connecting line that crosses between steps */}
          <div className="absolute top-1/3 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-magenta/40 via-magenta/60 to-magenta/40 transform -translate-y-1/2 z-0"></div>

          {/* Step 1 - with higher z-index to appear above line */}
          <div className="flex flex-col items-center relative z-10">
            <div className="p-3 rounded-full bg-gradient-to-br from-magenta to-magentaDark flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
                1
              </span>
            </div>
            <div className="mt-2 text-primaryText font-medium text-sm">
              Locate
            </div>
          </div>

          {/* Step 2 - with higher z-index to appear above line */}
          <div className="flex flex-col items-center relative z-10">
            <div className="p-3 rounded-full bg-gradient-to-br from-magenta to-magentaDark flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
                2
              </span>
            </div>
            <div className="mt-2 text-primaryText font-medium text-sm">
              Document
            </div>
          </div>
        </div>

        {/* Steps Container */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Step 1 */}
          <Step
            imageSrc="/assets/Home/locate-capture.svg"
            imageAlt="Map with property boundaries"
            headline="Map & Mark Boundaries"
            description="Use satellite view to pinpoint exact property corners and routes"
            keyFeatures={[
              "Satellite mapping",
              "Polygon boundary drawing",
              "Road route measurement",
              "Boundary screenshots",
            ]}
          />

          {/* Step 2 */}
          <Step
            imageSrc="/assets/Home/gather.svg"
            imageAlt="Documenting property"
            headline="Gather Evidence"
            description="Capture photos, measurements, and condition notes"
            keyFeatures={[
              "Geotagged photos",
              "Measurement recording",
              "Voice notes",
              "Checklist completion",
            ]}
          />
        </div>
      </div>
    </div>
  );
}
