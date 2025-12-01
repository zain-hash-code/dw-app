import { Link, useNavigate, useLocation } from "react-router-dom";
import useUserStore from "@/services/stores/userStore";
import { useTheme, ThemeProvider } from "@/context/ThemeContext";

import {
  CircleUser,
  FileStack,
  GraduationCap,
  Home,
  Menu,
  TimerReset,
  TrafficCone,
  UserCog,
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
import Logo from "@/assets/logo.png";

const TopbarContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUserStore();
  const { theme, toggleTheme } = useTheme();
  const logout = useUserStore((state) => state.logout);
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  const handleProfile = async () => {
    try {
      navigate("/instructor/profile");
    } catch (error) {
      console.error("Navigation error:", error);
    }
  };
  
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-white dark:bg-gray-900 dark:border-gray-800 px-4 lg:h-[60px] lg:px-6 transition-colors duration-200">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col bg-white dark:bg-gray-900 border-r dark:border-gray-800">
            <nav className="grid gap-2 text-lg font-medium overflow-y-auto max-h-[calc(100vh-4rem)] pr-2">
              <Link
                to="/instructor/dashboard"
                className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white"
              >
                <img src={Logo} className="h-8 w-8" />
                <h2>Drive Well</h2>
              </Link>
              <Link
                to="/instructor/dashboard"
                className={`mx-[-0.65rem] mt-4 flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname === "/instructor/dashboard"
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Home className="h-5 w-5" />
                Dashboard
              </Link>
              <Link
                to="/instructor/students"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/students")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >

                <GraduationCap className="h-5 w-5" />
                Students
              </Link>
              <Link
                to="/instructor/calendar"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/calendar")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Calendar className="h-5 w-5" />
                Calendar
              </Link>
              <Link
                to="/instructor/driving-sessions"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/driving-sessions")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TrafficCone className="h-5 w-5" />
                Driving Sessions (BTW)
              </Link>
              <Link
                to="/instructor/one-on-one-sessions"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith(
                    "/instructor/one-on-one-sessions"
                  )
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TimerReset className="h-5 w-5" />1 on 1 Sessions
              </Link>

              <Link
                to="/instructor/documents"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/documents")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-5 w-5" />
                Documents
              </Link>
              <Link
                to="/instructor/pending-students"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/pending-students")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserCog className="h-5 w-5" /> Pending Students
              </Link>
              <Link
                to="/instructor/signed-contracts"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/signed-contracts")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-5 w-5" /> Signed Contracts
              </Link>
              <Link
                to="/instructor/licenses"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/instructor/licenses")
                    ? "bg-muted dark:bg-gray-800 text-foreground dark:text-white"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-5 w-5" /> Licenses
              </Link>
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
                <CircleUser className="h-5 w-5" />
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
