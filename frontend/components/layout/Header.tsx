import Link from "next/link";
import Navigation from "./Navigation";
import MobileNavigation from "./MobileNavigation";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/" aria-label="John Paul Jacob, homepage">
          JPJ<span>.</span>
        </Link>
        <div className="desktop-navigation"><Navigation /></div>
        <MobileNavigation />
      </div>
    </header>
  );
}
