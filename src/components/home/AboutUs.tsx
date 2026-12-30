import React from "react";
import printingProcess from "@/assets/showcase-printing-process.jpg";

const AboutUs = () => {
  return (
    <section id="about-us" className="bg-[#ffe5d0] py-20 text-[#1f1a17] md:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 md:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
              About <span className="italic text-primary">Roge</span>
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-[#1f1a17]/75">
              We began as passionate individuals who loved the art of printing on garments. As we
              grew, we envisioned a way to simplify the custom printing process for everyone.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-[#1f1a17]/75">
              Our goal became clear: to develop an easy-to-use model that empowers our clients to
              design and order their unique pieces right from the comfort of their homes. We're
              dedicated to making custom printing accessible, creative, and enjoyable.
            </p>
          </div>

          <img
            src={printingProcess}
            alt="Screen printing in progress"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
        </div>
      </div>
    </section>
  );
};

export default AboutUs;