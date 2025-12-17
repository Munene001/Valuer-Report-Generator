import Link from "next/link";
import Button from "./components/ui/button";
import { MoveRight } from "lucide-react";

export default function Home() {
  return (
    <div className="font-[Plus_Jakarta_Sans] md:grid grid-cols-[60%_40%] text-secondaryText">
      <div className="p-4 flex flex-col">
        <div className="text-[22px] w-fit p-2 bg-gray-900/10 border border-white rounded-3xl  mb-1">
          Save hours of Manual work
        </div>
        <div className="text-[60px] leading-[65px]  font-[Poppins] text-primaryText mb-4">
          Generate Proffesional Property Reports in minutes
        </div>
        <div className="text-[18px] leading-[30px mb-5">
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
      <div></div>
    </div>
  );
}
