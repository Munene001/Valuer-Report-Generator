import Link from "next/link";
import Button from "../components/ui/button";
import { MoveRight } from "lucide-react";
import Phase1 from "./components/phase1/page";
import Phase2 from "./components/phase2/page";

export default function Home() {
  return (
    <div className="text-secondaryText  font-[Plus_Jakarta_Sans] ">
      <div className="md:grid grid-cols-[60%_40%] mb-4 p-4">
        <div className=" flex flex-col">
          <div className="text-[22px] w-fit p-2 bg-gray-900/10 border border-white rounded-3xl  mb-2">
            Save hours of Manual work
          </div>
          <div className="text-[65px] leading-[65px]  font-[Poppins] text-primaryText mb-5">
            Generate Proffesional Property Reports in minutes
          </div>
          <div className="text-[20px] leading-[30px mb-6">
            Designed specifically for{" "}
            <span className="font-semibold text-magenta">
              surveyors, valuers, and property inspectors
            </span>{" "}
            who need fast, accurate, and professional documentation for property
            assessments, valuations, and compliance reports.
          </div>
          <Button className="font-semibold flex flex-row gap-2 items-center">
            <span>Start FreeTrial</span> <MoveRight color="white" size={22} />
          </Button>
        </div>
        <div className="flex flex-row justify-center gap-4">
          <img
            src="/assets/Home/s-left.webp"
            alt="sample app"
            className=" h-[70vh] animate-glide-in"
          />
        </div>
      </div>
      <div className=" bg-gray-100 py-8 rounded-3xl px-4">
        <div className="text-primaryText bg-gray-100 text-[60px] text-center font-[500] font-[Poppins]">
          HOW IT WORKS
        </div>
        <div className="text-secondaryText text-[20px] text-center max-w-3xl mx-auto mb-4 ">
          No more switching between maps, cameras, notes, and Word docs. One
          workflow from field to final report.
        </div>
        <Phase1/>
        <Phase2/>
      </div>
    </div>
  );
}
