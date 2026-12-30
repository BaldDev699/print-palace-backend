import React from "react";
import HowItWorksStep from "./HowItWorksStep";

const steps = [
  {
    stepNumber: 1,
    title: "Design it",
    description: "Pick a product and create your design in our online studio.",
  },
  {
    stepNumber: 2,
    title: "Manufacturer reviews",
    description: "A verified manufacturer checks your design and confirms they can make it.",
  },
  {
    stepNumber: 3,
    title: "Pay and produce",
    description: "Pay securely once confirmed and production begins.",
  },
  {
    stepNumber: 4,
    title: "Delivery",
    description: "Your custom items are packaged and delivered to you.",
  },
];

// Faint paper grain
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")`;

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#14100d] py-20 text-[#f6eee6] lg:py-28"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16 max-w-2xl">
          <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
            Getting your custom prints is <span className="italic text-primary">easy.</span>
          </h2>
        </div>

        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <HowItWorksStep key={step.stepNumber} {...step} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;