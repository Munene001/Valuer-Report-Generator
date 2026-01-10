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
          <div className="md:text-[65px] text-[55px] leading-[65px]  font-[Poppins] text-primaryText mb-5">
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
        <div className="md:flex md:flex-row hidden justify-center gap-4">
          <img
            src="/assets/Home/s-left.webp"
            alt="sample app"
            className=" md:h-[70vh] h-[20vh] animate-glide-in"
          />
        </div>
      </div>
      <div className=" bg-magenta py-8 rounded-3xl md:px-8 px-4 text-center">
        <div className=" bg-gradient-to-r from-magenta to-magentaDark text-black px-6 py-2 rounded-full text-sm font-semibold mb-4 tracking-wide">
          SIMPLE 4-STEP PROCESS
        </div>
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-15 font-[Poppins]">
          From Site Visit to Professional Report in One Seamless Workflow
        </h2>
        

        <Phase1 />
        <Phase2 />
      </div>
    </div>
  );
}
