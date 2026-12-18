import tshirtBasic from "@/assets/template-tshirt-basic.jpg";
import tshirtVneck from "@/assets/template-tshirt-vneck.jpg";
import tshirtLongsleeve from "@/assets/template-tshirt-longsleeve.jpg";
import hoodieClassic from "@/assets/template-hoodie-classic.jpg";
import hoodieZip from "@/assets/template-hoodie-zip.jpg";
import capBaseball from "@/assets/template-cap-baseball.jpg";
import flag from "@/assets/template-flag.jpg";
import waterBottle from "@/assets/template-water-bottle.jpg";
import keyholder from "@/assets/template-keyholder.jpg";
import wristband from "@/assets/template-wristband.jpg";
import packagingBag from "@/assets/template-packaging-bag.jpg";
import ticketingBand from "@/assets/template-ticketing-band.jpg";
import businessCard from "@/assets/template-business-card.jpg";
import teardropBanner from "@/assets/template-teardrop-banner.jpg";

// The "id" must match the template ids in src/hooks/useTemplates.ts
export const blankProducts = [
  { id: "tshirt-basic", name: "Basic T-Shirt", category: "T-Shirts", description: "Classic crew neck t-shirt perfect for everyday designs", image: tshirtBasic },
  { id: "tshirt-vneck", name: "V-Neck T-Shirt", category: "T-Shirts", description: "Stylish v-neck design for a modern look", image: tshirtVneck },
  { id: "tshirt-longsleeve", name: "Long Sleeve T-Shirt", category: "T-Shirts", description: "Long sleeve comfort for cooler weather", image: tshirtLongsleeve },
  { id: "hoodie-classic", name: "Classic Hoodie", category: "Hoodies", description: "Comfortable pullover hoodie with front pocket", image: hoodieClassic },
  { id: "hoodie-zip", name: "Zip-Up Hoodie", category: "Hoodies", description: "Full zip hoodie with hood and front zipper", image: hoodieZip },
  { id: "cap-baseball", name: "Baseball Cap", category: "Caps", description: "Classic baseball cap with curved brim", image: capBaseball },
  { id: "flag-custom", name: "Custom Flag", category: "Promotional", description: "Custom flag for events, advertising, and branding", image: flag },
  { id: "water-bottle-custom", name: "Water Bottle", category: "Drinkware", description: "Custom water bottle with wraparound design area", image: waterBottle },
  { id: "key-holder-custom", name: "Key Holder", category: "Accessories", description: "Custom key holder with logo area", image: keyholder },
  { id: "wristband-custom", name: "Wristband", category: "Accessories", description: "Custom wristband for events and identification", image: wristband },
  { id: "packaging-bag-custom", name: "Packaging Bag", category: "Packaging", description: "Custom packaging bag for retail and branding", image: packagingBag },
  { id: "ticketing-band-custom", name: "Ticketing Band", category: "Events", description: "Security ticketing band for events and venues", image: ticketingBand },
  { id: "business-card-custom", name: "Business Card", category: "Stationery", description: "Professional business card design", image: businessCard },
  { id: "teardrop-banner-custom", name: "Teardrop Banner", category: "Advertising", description: "Eye-catching teardrop banner for outdoor advertising", image: teardropBanner },
];