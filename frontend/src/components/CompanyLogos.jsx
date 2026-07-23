import React from "react";
import { motion } from "framer-motion";
import { 
  SiMeta, SiGoogle, SiStripe, SiAmazon, SiNotion, SiNetflix, SiSpotify, SiAirbnb, SiUber, SiTesla,
  SiNvidia, SiSalesforce, SiIntel, SiAdobe, SiPaypal, SiOracle, SiTiktok 
} from "react-icons/si";
import { FaMicrosoft, FaApple } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6"; // Standard X logo

const logos = [
  { icon: SiMeta, name: "Meta" },
  { icon: SiGoogle, name: "Google" },
  { icon: SiStripe, name: "Stripe" },
  { icon: FaMicrosoft, name: "Microsoft" },
  { icon: SiAmazon, name: "Amazon" },
  { icon: FaApple, name: "Apple" },
  { icon: SiNvidia, name: "Nvidia" },
  { icon: SiNetflix, name: "Netflix" },
  { icon: SiNotion, name: "Notion" },
  { icon: SiSpotify, name: "Spotify" },
  { icon: SiSalesforce, name: "Salesforce" },
  { icon: SiAirbnb, name: "Airbnb" },
  { icon: SiUber, name: "Uber" },
  { icon: SiTesla, name: "Tesla" },
  { icon: SiIntel, name: "Intel" },
  { icon: SiAdobe, name: "Adobe" },
  { icon: SiPaypal, name: "PayPal" },
  { icon: FaXTwitter, name: "X" },
  { icon: SiOracle, name: "Oracle" },
  { icon: SiTiktok, name: "TikTok" },
];

export default function CompanyLogos() {
  return (
    <div className="company-logos-container">
      <p style={{ textAlign: "center", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "0.5rem" }}>
        Prepare for roles at top companies
      </p>
      <div className="company-logos-track">
        {/* We duplicate the array to create a seamless infinite scrolling loop */}
        {[...logos, ...logos, ...logos].map((logo, index) => {
          const Icon = logo.icon;
          return (
            <div key={index} className="company-logo-item">
              <Icon className="company-logo-icon" />
              <span className="company-logo-name">{logo.name}</span>
            </div>
          );
        })}
      </div>

      <style>{`
        .company-logos-container {
          position: relative;
          width: 100%;
          overflow: hidden;
          padding: 2.5rem 0;
          background: transparent;
          border-top: 1px solid rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
        }

        .company-logos-track {
          display: flex;
          align-items: center;
          gap: 6rem;
          width: max-content;
          animation: infiniteScroll 40s linear infinite;
        }

        .company-logos-track:hover {
          animation-play-state: paused;
        }

        .company-logo-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: rgba(255, 255, 255, 0.4);
          transition: all 0.3s ease;
          cursor: default;
        }

        .company-logo-item:hover {
          color: rgba(255, 255, 255, 0.9);
          transform: scale(1.05);
        }

        .company-logo-icon {
          font-size: 1.8rem;
        }

        .company-logo-name {
          font-size: 1.4rem;
          font-weight: 600;
          letter-spacing: -0.02em;
          font-family: 'DM Sans', sans-serif;
        }

        @keyframes infiniteScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            /* Scroll exactly 1/3 of the width since we duplicated it 3 times */
            transform: translateX(calc(-100% / 3));
          }
        }

        @media (max-width: 768px) {
          .company-logos-container {
            padding: 1.5rem 0;
          }
          .company-logos-track {
            gap: 3rem;
          }
          .company-logo-icon {
            font-size: 1.4rem;
          }
          .company-logo-name {
            font-size: 1.1rem;
          }
        }
      `}</style>
    </div>
  );
}
