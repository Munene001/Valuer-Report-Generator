import Step from "../step";

export default function Phase2() {
  return (
    <div className="mb-16">
      {/* Phase Header */}
      <div className="text-center mb-10">
        <div className="inline-block bg-gradient-to-r from-magenta to-magentaDark text-white px-5 py-1.5 rounded-full text-[25px] font-semibold mb-3">
          Phase 2: Report Generation - Create & Export Reports
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline Numbers - Centered under line */}
        <div className="grid grid-cols-3 items-center mb-10">
          {/* Step 3 with right line */}
          <div className="flex flex-col items-center relative">
            <div className="p-3 rounded-full bg-gradient-to-br from-magenta to-magentaDark flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
                3
              </span>
            </div>
            <div className="mt-2 text-primaryText font-medium text-sm">
              Template
            </div>
            {/* Right connecting line */}
            <div className="hidden md:block absolute top-1/3 right-0 w-1/2 h-0.5 bg-magenta/50"></div>
          </div>

          {/* Step 4 with both lines */}
          <div className="flex flex-col items-center relative">
            <div className="p-3 rounded-full bg-gradient-to-br from-magenta to-magentaDark flex items-center justify-center shadow-md">
              <span className="text-white text-xl z-1000 font-bold font-[Poppins]">
                4
              </span>
            </div>
            <div className="mt-2 text-primaryText font-medium text-sm">
              Customize
            </div>
            {/* Left connecting line */}
            <div className="hidden md:block absolute top-1/3 left-0 w-1/2 h-0.5 bg-magenta/50"></div>
            {/* Right connecting line */}
            <div className="hidden md:block absolute top-1/3 right-0 w-1/2 h-0.5 bg-magenta/50"></div>
          </div>

          {/* Step 5 with left line */}
          <div className="flex flex-col items-center relative">
            <div className="p-3 rounded-full bg-gradient-to-br from-magenta to-magentaDark flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
                5
              </span>
            </div>
            <div className="mt-2 text-primaryText font-medium text-sm">
              Export
            </div>
            {/* Left connecting line */}
            <div className="hidden md:block absolute top-1/3 left-0 w-1/2 h-0.5 bg-magenta/50"></div>
          </div>
        </div>

        {/* Steps Container */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Step 3 */}
          <Step
            imageSrc="/assets/Home/template-selection.svg"
            imageAlt="Choose template"
            headline="Select Template"
            description="Pick a professional template for your report type"
            keyFeatures={[
              "Template library",
              "Drag & drop photos",
              "Auto-insert maps",
              "Data validation",
            ]}
          />

          {/* Step 4 */}
          <Step
            imageSrc="/assets/Home/populate-template.svg"
            imageAlt="Customize report"
            headline="Customize Content"
            description="Edit and tailor to client needs"
            keyFeatures={[
              "Brand customization",
              "Section editing",
              "Annotation tools",
              "Proofreading",
            ]}
          />

          {/* Step 5 */}
          <Step
            imageSrc="/assets/Home/export-download.svg"
            imageAlt="Export report"
            headline="Export & Share"
            description="Generate final client-ready documentation"
            keyFeatures={[
              "PDF/Word export",
              "Client sharing",
              "Digital signatures",
              "Version control",
            ]}
          />
        </div>
      </div>
    </div>
  );
}
