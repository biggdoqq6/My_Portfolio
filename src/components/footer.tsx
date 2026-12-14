import { ArrowUp } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { Brand } from "./brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a href="#home" className="brand" aria-label={`${portfolio.brand} — Portfolio home`}>
          <Brand name={portfolio.brand} />
        </a>
        <p>© {new Date().getFullYear()} {portfolio.profile.name}</p>
        <a href="#home" className="back-to-top">
          {portfolio.footer.backToTop}
          <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
