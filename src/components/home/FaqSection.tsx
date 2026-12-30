import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqData = [
  {
    question: "How much and how long does it take to deliver?",
    answer:
      "Delivery costs and times vary depending on your location. We plan to implement a map estimator that will show you the estimated delivery cost and time based on the point you pick. For now, standard shipping usually takes 3-7 business days within the country, and costs are calculated at checkout.",
  },
  {
    question: "What types of products can I customize?",
    answer:
      "You can customize a wide range of products including t-shirts, hoodies, sweatshirts, caps, mugs, phone cases, posters, and more. Check our 'Products' section for the full list!",
  },
  {
    question: "What file formats do you accept for designs?",
    answer:
      "We recommend using high-resolution PNG, JPEG, SVG, or PDF files for the best print quality. Our design tool will guide you if your file needs adjustments.",
  },
  {
    question: "Is there a minimum order quantity?",
    answer:
      "For many of our products, there is no minimum order quantity! You can order just one item if you'd like. We also offer discounts for bulk orders.",
  },
  {
    question: "Can I see a preview of my design before ordering?",
    answer:
      "Yes! Our online design tool allows you to see a digital mock-up of your design on the product before you place your order.",
  },
];

const FaqSection = () => {
  return (
    <section id="faq" className="bg-[#fffbf8] py-20 text-[#1f1a17] md:py-28">
      <div className="container mx-auto grid gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-8">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
            Questions, <span className="italic text-primary">answered.</span>
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-[#1f1a17]/70">
            Can't find what you're looking for? Feel free to{" "}
            <a
              href="#contact"
              className="font-semibold text-[#1f1a17] underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
            >
              contact us
            </a>
            .
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqData.map((item, index) => (
            <AccordionItem
              value={`item-${index + 1}`}
              key={index}
              className="border-b border-[#1f1a17]/15"
            >
              <AccordionTrigger className="py-6 text-left text-lg font-medium hover:no-underline sm:text-xl [font-family:var(--font-heading)]">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-[#1f1a17]/70">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FaqSection;