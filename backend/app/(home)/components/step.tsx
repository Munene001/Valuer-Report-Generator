import Image from 'next/image';

interface StepProps {
  imageSrc: string;
  imageAlt: string;
  headline: string;
  description: string;
  keyFeatures: string[];
}

export default function Step({
  imageSrc,
  imageAlt,
  headline,
  description,
  keyFeatures,
}: StepProps) {
  return (
    <div className="flex flex-col items-center text-center p-4 rounded-xl bg-gray-50">
      {/* Visual Image - Reduced size */}
      <div className="mb-6 w-full max-w-sm">
        <div className="relative h-48 w-full rounded-xl overflow-hidden shadow-md">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </div>
      
      {/* Headline - Reduced size */}
      <h3 className="text-primaryText text-[24px] font-[500] font-[Poppins] mb-3">
        {headline}
      </h3>
      
      {/* Description - Reduced size & wordiness */}
      <p className="text-secondaryText text-[16px] leading-[24px] mb-6 max-w-md">
        {description}
      </p>
      
      {/* Key Features - Single column */}
      <div className="space-y-2 text-left w-full max-w-md">
        {keyFeatures.map((feature, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className="text-magenta flex-shrink-0">✓</div>
            <span className="text-secondaryText text-[14px]">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  );
}