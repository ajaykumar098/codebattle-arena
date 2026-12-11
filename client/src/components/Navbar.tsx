import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import ConnectionIndicator from "./ui/ConnectionIndicator";
import Button from "./ui/Button";

const NAV_LINKS = [
  { label: "Problems", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Daily Challenge", to: "/coding" },
  { label: "Challenge a Friend", to: "/play" },
];

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/login");
  };

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-all duration-200 lg:px-4 ${
      isActive
        ? "bg-accent/15 text-accent"
        : "text-muted hover:bg-elevated hover:text-fg"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent font-mono text-xs font-bold text-on-accent shadow-[0_0_0_4px_rgb(45_212_191/0.12)] transition-transform duration-200 hover:scale-105">
            CB
          </span>
          <span className="truncate font-display text-[15px] font-semibold tracking-tight text-fg">
            CodeBattle<span className="text-accent">Arena</span>
          </span>
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClasses}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ConnectionIndicator />
          {token ? (
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <NavLink to="/login">
              <Button size="sm">Login</Button>
            </NavLink>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-line text-fg transition-colors hover:border-line-strong hover:bg-elevated md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="animate-slide-down border-t border-line bg-canvas md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-3 text-sm font-medium transition-colors duration-150 ${
                    isActive ? "bg-elevated text-fg" : "text-muted hover:bg-elevated hover:text-fg"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-line px-3 py-3">
              <ConnectionIndicator />
              {token ? (
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              ) : (
                <NavLink to="/login" onClick={() => setMenuOpen(false)}>
                  <Button size="sm">Login</Button>
                </NavLink>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
