import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Code2, Trophy, User as UserIcon, LogOut, Flame } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
      isActive
        ? "bg-accent text-foreground"
        : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
    }`;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/70 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" data-testid="navbar-logo">
          <div className="h-8 w-8 rounded-lg bg-primary/15 text-primary grid place-items-center border border-primary/25">
            <Code2 className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">FrontForge</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/problems" className={linkClass} data-testid="nav-problems">
            Problems
          </NavLink>
          <NavLink to="/leaderboard" className={linkClass} data-testid="nav-leaderboard">
            Leaderboard
          </NavLink>
          {user && (
            <NavLink to={`/profile/${user.id}`} className={linkClass} data-testid="nav-profile">
              Profile
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div
                className="hidden sm:flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/25"
                data-testid="navbar-streak"
                title="Current streak"
              >
                <Flame className="h-3.5 w-3.5" />
                <span className="font-medium">{user.streak || 0} day</span>
              </div>
              <div
                className="hidden sm:flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-primary/10 text-primary border border-primary/25"
                data-testid="navbar-points"
                title="Total points"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span className="font-medium">{user.points || 0} pts</span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="h-9 w-9 rounded-full border border-border hover:border-primary/40 transition-colors"
                    data-testid="navbar-user-menu"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.avatar} alt={user.username} />
                      <AvatarFallback className="bg-secondary text-xs">
                        {(user.username || "U").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{user.username}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(`/profile/${user.id}`)} data-testid="menu-view-profile">
                    <UserIcon className="h-4 w-4 mr-2" /> View Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/leaderboard")}>
                    <Trophy className="h-4 w-4 mr-2" /> Leaderboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    data-testid="menu-logout"
                  >
                    <LogOut className="h-4 w-4 mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild data-testid="navbar-login-button">
                <Link to="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild data-testid="navbar-signup-button">
                <Link to="/register">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
