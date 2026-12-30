import React from "react";

interface HowItWorksStepProps {
  stepNumber: number;
  title: string;
  description: string;
}

const HowItWorksStep: React.FC<HowItWorksStepProps> = ({ stepNumber, title, description }) => {
  return (
    <div className="border-t border-white/15 pt-6 transition-colors duration-300 hover:border-primary">
      <span className="text-5xl font-normal italic text-primary [font-family:var(--font-heading)]">
        {String(stepNumber).padStart(2, "0")}
      </span>
      <h3 className="mt-5 text-2xl font-medium text-[#f6eee6]">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-[#f6eee6]/60">{description}</p>
    </div>
  );
};

export default HowItWorksStep;