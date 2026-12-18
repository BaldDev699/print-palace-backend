import React from "react";
import HowItWorksStep from "./HowItWorksStep";
import { Lightbulb, Pencil, ShoppingCart, Truck } from "lucide-react";

const steps = [
  { stepNumber: 1, title: "Design It", description: "Pick a product and create your design in our online studio.", IconComponent: Pencil },
  { stepNumber: 2, title: "Manufacturer Reviews", description: "A verified manufacturer checks your design and confirms they can make it.", IconComponent: Lightbulb },
  { stepNumber: 3, title: "Pay & Produce", description: "Pay securely once confirmed and production begins.", IconComponent: ShoppingCart },
  { stepNumber: 4, title: "Delivery", description: "Your custom items are packaged and delivered to you.", IconComponent: Truck },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-neutral-950 py-16 text-white lg:py-24"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            How it works
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Getting your custom prints is easy
          </h2>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-10 hidden h-px bg-gradient-to-r from-transparent via-white/25 to-transparent lg:block" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <HowItWorksStep key={step.stepNumber} {...step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;