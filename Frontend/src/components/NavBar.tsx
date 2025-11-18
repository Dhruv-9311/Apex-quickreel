// src/components/NavBar.tsx
import { Link, useLocation, useNavigate } from "react-router-dom";
import React from "react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useAuth, logout } from "@/lib/auth";

const navItems = [
  { path: "/", label: "Home" },
  { path: "/editor", label: "Editor" },
  { path: "/status", label: "Status" },
  { path: "/samples", label: "Samples" },
  { path: "/about", label: "About" },
];

function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const userRole = user?.role;

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
    navigate('/logout');
  };

  return (
    <nav
      className="
        sticky top-0 z-50 w-full h-20
        border-b border-white/6
        bg-transparent
        backdrop-blur-2xl
        supports-backdrop-filter:bg-transparent
      "
      style={{
        // subtle translucent charcoal + faint gold wash so nav reads warm but not opaque
        background:
          "linear-gradient(to bottom, rgba(11,12,14,0.72), rgba(11,12,14,0.60)), radial-gradient(ellipse at top, rgba(255,237,165,0.06), transparent 70%)",
      }}
    >
      <div className="container mx-auto flex h-full items-center justify-between px-4 text-white">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 rounded-full px-3 py-2 transition hover:bg-white/3"
        >
          <span
            className="
              flex h-11 w-11 items-center justify-center rounded-2xl
              bg-[#ffeda5]/20 text-[#ffeda5] font-semibold
              shadow-inner shadow-black/30
            "
            aria-hidden="true"
          >
            A
          </span>

          <div className="text-left leading-tight">
            <p className="text-base font-semibold text-[#ffeda5]">Apex</p>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                asChild
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-full px-4 font-medium text-white/70 hover:text-white hover:bg-white/4",
                  isActive &&
                    "bg-[#ffeda5]/18 text-[#ffeda5] hover:bg-[#ffeda5]/18"
                )}
              >
                <Link to={item.path}>{item.label}</Link>
              </Button>
            );
          })}
          {userRole === 'creator' && (
            <>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-full px-4 font-medium text-white/70 hover:text-white hover:bg-white/4",
                  location.pathname === "/creator" &&
                    "bg-[#ffeda5]/18 text-[#ffeda5] hover:bg-[#ffeda5]/18"
                )}
              >
                <Link to="/creator">Creator Dashboard</Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-full px-4 font-medium text-white/70 hover:text-white hover:bg-white/4",
                  location.pathname === "/upload" &&
                    "bg-[#ffeda5]/18 text-[#ffeda5] hover:bg-[#ffeda5]/18"
                )}
              >
                <Link to="/upload">Upload Template</Link>
              </Button>
            </>
          )}
          {userRole === 'customer' && (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-full px-4 font-medium text-white/70 hover:text-white hover:bg-white/4",
                location.pathname === "/marketplace" &&
                  "bg-[#ffeda5]/18 text-[#ffeda5] hover:bg-[#ffeda5]/18"
              )}
            >
              <Link to="/marketplace">Marketplace</Link>
            </Button>
          )}
        </div>

        {/* Right Buttons */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div className="text-sm text-white/70 mr-2">
                Welcome, {user?.name || 'User'}
              </div>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="
                  rounded-full border border-white/10 px-4 text-white/80
                  hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30"
              >
                <Link to="/logout" onClick={handleLogout}>
                  Logout
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="
                  rounded-full border border-white/10 px-4 text-white/80
                  hover:bg-white/6 hover:ring-[#ffeda5]/20"
              >
                <Link to="/signin">Sign in</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="
                  rounded-full bg-[#ffeda5] text-slate-900 px-5
                  shadow-lg shadow-black/20 hover:bg-[#ffe17f]"
              >
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
