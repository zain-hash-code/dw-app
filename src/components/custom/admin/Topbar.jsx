import { Link, useNavigate, useLocation } from "react-router-dom";
import useUserStore from "@/services/stores/userStore";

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

const Topbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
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
      <header className="flex h-14 items-center gap-4 border-b bg-white px-4 lg:h-[60px] lg:px-6">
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
          <SheetContent side="left" className="flex flex-col">
            <nav className="grid gap-2 text-lg font-medium overflow-y-auto max-h-[calc(100vh-4rem)] pr-2">
              <Link
                to="/"
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <Package2 className="h-6 w-6" />
                <span>Drive Well</span>
              </Link>
              <Link
                to="/admin/dashboard"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <Home className="h-5 w-5" />
                Dashboard
              </Link>
              <Link
                to="/admin/instructors"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <UserRoundCog className="h-5 w-5" />
                Instructors
              </Link>
              <Link
                to="/admin/driving-sessions"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <TrafficCone className="h-5 w-5" />
                Behind the Wheel (BTW)
              </Link>
              <Link
                to="/admin/one-on-one-sessions"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <TimerReset className="h-5 w-5" />1 on 1 Sessions
              </Link>
              <Link
                to="/admin/documents"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <FileStack className="h-5 w-5" />
                Documents
              </Link>
              <Link
                to="/admin/packages"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <Flame className="h-5 w-5" />
                Packages
              </Link>
              <Link
                to="/admin/bookkeeping"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <DollarSign className="h-5 w-5" />
                Bookkeeping
              </Link>
              <Link
                to="/admin/pending-students"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <UserCog className="h-5 w-5" />
                Pending Students
              </Link>
              <Link
                to="/admin/contractors"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <HardHat className="h-5 w-5" />
                Contractors
              </Link>
              <Link
                to="/admin/email-logs"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <Mail className="h-5 w-5" />
                Email Logs
              </Link>
              <Link
                to="/admin/cities"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <LandPlot className="h-5 w-5" />
                Cities
              </Link>
              <Link
                to="/admin/fluentform-logs"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <History className="h-5 w-5" />
                FluentForm Logs
              </Link>
              <Link
                to="/admin/signed-contracts"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <FileText className="h-5 w-5" />
                Signed Contracts
              </Link>
              <Link
                to="/admin/reschedule-submissions"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <CalendarCogIcon className="h-5 w-5" />
                Reschedule Submissions
              </Link>
              <Link
                to="/admin/license-bundles"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <IdCard className="h-5 w-5" />
                License Bundles
              </Link>
              <Link
                to="/admin/calendars"
                className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 transition-all hover:text-foreground ${
                  location.pathname.startsWith("/admin/calendars")
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <Calendar className="h-5 w-5" />
                Calendars
              </Link>
              {/* <Link
                to="/admin/instructor-licenses"
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <FileText className="h-5 w-5" />
                Instructor Licenses
              </Link> */}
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <CircleUser className="h-5 w-5" />
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleProfile}>Profile</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
    </>
  );
};

export default Topbar;
