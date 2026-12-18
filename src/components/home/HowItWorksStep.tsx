import React from "react";
import { LucideProps } from "lucide-react";

interface HowItWorksStepProps {
  stepNumber: number;
  title: string;
  description: string;
  IconComponent: React.ComponentType<LucideProps>;
}

const HowItWorksStep: React.FC<HowItWorksStepProps> = ({
  stepNumber,
  title,
  description,
  IconComponent,
}) => {
  return (
    <div className="group relative rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:bg-white/10">
      <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30">
        <IconComponent size={30} />
        <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-neutral-950 bg-white text-xs font-bold text-neutral-950">
          {stepNumber}
        </span>
      </div>
      <h3 className="mb-2 text-xl font-semibold text-white">{title}</h3>
      <p className="text-sm text-white/65">{description}</p>
    </div>
  );
};

export default HowItWorksStep;