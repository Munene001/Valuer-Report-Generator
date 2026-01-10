import Step from "../step";

export default function Phase2() {
  return (
    <div className="mb-16">
      {/* Timeline */}
    
        {/* Timeline Numbers - Centered under line */}
        <div className="md:grid md:grid-cols-2 hidden items-center mb-8">
          
          <div className="flex flex-col items-center relative z-10">
            <div className="p-3 rounded-full bg-black lex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
               Step 3
              </span>
            </div>
            <div className="mt-2 text-white font-medium text-sm">
              Prepare
            </div>
          </div>

         
          <div className="flex flex-col items-center relative z-10">
            <div className="p-3 rounded-full bg-black flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-bold font-[Poppins]">
              Step  4
              </span>
            </div>
            <div className="mt-2 text-white font-medium text-sm">
              Download
            </div>
          </div>
        </div>

        {/* Steps Container */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Step 3 */}
          <Step
          stepNumber={3}
            imageSrc="/assets/Home/template-selection.svg"
            imageAlt="Choose template"
            headline="Fill out the template"
            description="Once your template is picked it will already be in a format. You just need to fill out and change things to match desired outcome"
            Features={[
              "Designed already just needs swapping of details",
              "Insert images and screenshots easily",
              "Proof read and ensure it is ready to go",
            ]}
          />

          {/* Step 4 */}
        

          {/* Step 5 */}
          <Step
          stepNumber={4}
            imageSrc="/assets/Home/export-download.svg"
            imageAlt="Export report"
            headline="Export & Share"
            description="Once client ready document is available you can email it to client or download to print"
            Features={[
              "PDF/Word export",
              "Client sharing",
              "Digital signatures",
            
            ]}
          />
        </div>
      </div>
    
  );
}
