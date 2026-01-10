import Step from "../step";

export default function Phase1() {
  return (
    <div className="mb-16">
      
      <div className="md:grid md:grid-cols-2 hidden  justify-center gap-24 mb-8 relative">
        {/* Step 1 - with higher z-index to appear above line */}
        <div className="flex flex-col items-center relative z-10">
          <div className="p-3 rounded-full bg-black flex items-center justify-center shadow-md">
            <span className="text-white text-xl font-bold font-[Poppins]">
              Step 1
            </span>
          </div>
          <div className="mt-2 text-white font-medium text-sm">Locate</div>
        </div>

        {/* Step 2 - with higher z-index to appear above line */}
        <div className="flex flex-col items-center relative z-10">
          <div className="p-3 rounded-full bg-black flex items-center justify-center shadow-md">
            <span className="text-white text-xl font-bold font-[Poppins]">
              Step 2
            </span>
          </div>
          <div className="mt-2 text-white font-medium text-sm">Document</div>
        </div>
      </div>

      {/* Steps Container */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Step 1 */}
        <Step
          stepNumber={1}
          imageSrc="/assets/Home/locate-capture.svg"
          imageAlt="Map with property boundaries"
          headline="Collect Data on Site"
          description="Once on the site, take pictures and geolocation satelite screenshots using our app"
          Features={[
            "Use geolocation to to take screenshots of property in satelite mode",
            "Polygon boundary drawing",
            "Boundary screenshots",
          ]}
        />

        {/* Step 2 */}
        <Step
          stepNumber={2}
          imageSrc="/assets/Home/gather.svg"
          imageAlt="Documenting property"
          headline="Choose a Template For Your Report"
          description="Once the data has been collected, Choose a proffesional template that will be the design of your report"
          Features={[
            "Proffesional templates",
            "Custom template that you can reuse .",
            "Custom template available once the subscription is in place",
          ]}
        />
      </div>
      </div>
    
  );
}
