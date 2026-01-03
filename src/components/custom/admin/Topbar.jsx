import { Link, useNavigate, useLocation } from "react-router-dom";
import useUserStore from "@/services/stores/userStore";
import { useTheme, ThemeProvider } from "@/context/ThemeContext";

import {
  CalendarCogIcon,
  CircleUser,
  DollarSign,
  FileStack,
  FileText,
  Flame,
  HardHat,
  History,
  Home,
  IdCard,
  LandPlot,
  Mail,
  Menu,
  Package2,
  TimerReset,
  TrafficCone,
  UserCog,
  UserRoundCog,
  Calendar,
  Moon,
  Sun,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Automation from "./Automation";

const TopbarContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const logout = useUserStore((state) => state.logout);
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  const handleProfile = async () => {
    navigate("/admin/profile");
  };
  return (
    <>
      <header className="flex h-14 items-center gap-4 border-b bg-white dark:bg-gray-900 dark:border-gray-800 px-4 lg:h-[60px] lg:px-6 transition-colors duration-200">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
            >
              <Menu className="h-5 w-5 dark:text-white" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col bg-white dark:bg-gray-900 border-r dark:border-gray-800">
            <nav className="grid gap-2 text-lg font-medium overflow-y-auto max-h-[calc(100vh-4rem)] pr-2">
              <Link
                to="/"
                className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white"
              >
                <Package2 className="h-6 w-6" />
                <span>Drive Well</span>
              </Link>
              <Link
                to="/admin/dashboard"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname === "/admin/dashboard"
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Home className="h-5 w-5" />
                Dashboard
              </Link>
              <Link
                to="/admin/instructors"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/instructors")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserRoundCog className="h-5 w-5" />
                Instructors
              </Link>
              <Link
                to="/admin/driving-sessions"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/driving-sessions")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TrafficCone className="h-5 w-5" />
                Behind the Wheel (BTW)
              </Link>
              <Link
                to="/admin/one-on-one-sessions"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/one-on-one-sessions")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TimerReset className="h-5 w-5" />1 on 1 Sessions
              </Link>
              <Link
                to="/admin/documents"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/documents")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-5 w-5" />
                Documents
              </Link>
              <Link
                to="/admin/packages"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/packages")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Flame className="h-5 w-5" />
                Packages
              </Link>
              <Link
                to="/admin/bookkeeping"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/bookkeeping")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <DollarSign className="h-5 w-5" />
                Bookkeeping
              </Link>
              <Link
                to="/admin/pending-students"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/pending-students")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserCog className="h-5 w-5" />
                Pending Students
              </Link>
              <Link
                to="/admin/contractors"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/contractors")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <HardHat className="h-5 w-5" />
                Contractors
              </Link>
              <Link
                to="/admin/email-logs"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/email-logs")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Mail className="h-5 w-5" />
                Email Logs
              </Link>
              <Link
                to="/admin/cities"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/cities")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <LandPlot className="h-5 w-5" />
                Cities
              </Link>
              <Link
                to="/admin/fluentform-logs"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/fluentform-logs")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <History className="h-5 w-5" />
                FluentForm Logs
              </Link>
              <Link
                to="/admin/signed-contracts"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/signed-contracts")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileText className="h-5 w-5" />
                Signed Contracts
              </Link>
              <Link
                to="/admin/reschedule-submissions"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/reschedule-submissions")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <CalendarCogIcon className="h-5 w-5" />
                Reschedule Submissions
              </Link>
              <Link
                to="/admin/license-bundles"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/license-bundles")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <IdCard className="h-5 w-5" />
                License Bundles
              </Link>
              <Link
                to="/admin/calendars"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/calendars")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Calendar className="h-5 w-5" />
                Calendars
              </Link>
              <Automation />
            </nav>
          </SheetContent>
        </Sheet>
        <div className="w-full flex-1">
          {/* <form>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
              />
            </div>
          </form> */}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-yellow-500" />
            ) : (
              <Moon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full dark:bg-gray-800 dark:hover:bg-gray-700">
                <CircleUser className="h-5 w-5 dark:text-white" />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
              <DropdownMenuLabel className="text-gray-900 dark:text-white">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-800" />
              <DropdownMenuItem onClick={handleProfile} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800">Profile</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-800" />
              <DropdownMenuItem onClick={handleLogout} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800">Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
};

const Topbar = () => {
  return (
    <ThemeProvider>
      <TopbarContent />
    </ThemeProvider>
  );
};

export default Topbar;
