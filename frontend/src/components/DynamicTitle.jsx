import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function DynamicTitle() {
  const location = useLocation();

  useEffect(() => {
    let title = "NeuraHire | Career Intelligence";
    const path = location.pathname;

    if (path === "/") title = "Home | NeuraHire Career Intelligence";
    else if (path.startsWith("/about")) title = "About Us | NeuraHire";
    else if (path.startsWith("/pricing")) title = "Pricing & Plans | NeuraHire";
    else if (path.startsWith("/login")) title = "Login | NeuraHire";
    else if (path.startsWith("/register")) title = "Register | NeuraHire";
    else if (path.startsWith("/dashboard")) title = "Dashboard | NeuraHire";
    else if (path.startsWith("/resume-studio")) title = "Resume Studio | NeuraHire";
    else if (path.startsWith("/career-profile")) title = "Career Profile | NeuraHire";
    else if (path.startsWith("/ai-interview")) title = "AI Interview | NeuraHire";
    else if (path.startsWith("/my-reports")) title = "My Reports | NeuraHire";
    else if (path.startsWith("/billing")) title = "Billing | NeuraHire";
    else if (path.startsWith("/terms")) title = "Terms of Service | NeuraHire";
    else if (path.startsWith("/privacy")) title = "Privacy Policy | NeuraHire";
    else if (path.startsWith("/security")) title = "Security | NeuraHire";
    else if (path.startsWith("/ai-transparency")) title = "AI Transparency | NeuraHire";

    document.title = title;
  }, [location]);

  return null;
}
