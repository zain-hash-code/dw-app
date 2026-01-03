import { Link, useLocation } from "react-router-dom";
import {
  Bell,
  CircleUser,
  GraduationCap,
  Home,
  LineChart,
  Menu,
  Package,
  Package2,
  Search,
  ShoppingCart,
  TrafficCone,
  UserRoundCog,
  TimerReset,
  Users,
  FileStack,
  DollarSign,
  Flame,
  UserCog,
  HardHat,
  Mail,
  LandPlot,
  History,
  FileText,
  CalendarCogIcon,
  IdCard,
  Calendar,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/assets/logo.png";
import ConnectToGoogle from "./ConnectToGoogle";
import Cities from "../../../pages/dashboards/admin/Cities";
import Automation from "./Automation";

const Sidebar = () => {
  const location = useLocation();

  return (
    <>
      <div className="hidden border-r bg-white dark:bg-gray-900 dark:border-gray-800 md:block sticky left-0 inset-y-0 h-screen transition-colors duration-200">
        <div className="flex h-full flex-col gap-2 sticky top-0">
          <div className="flex h-14 items-center border-b dark:border-gray-800 px-4 lg:h-[60px] lg:px-6">
            <Link to="/" className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
              <img src={Logo} className="h-8 w-8" />
              <h2>Drive Well</h2>
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">
            <nav className="grid items-start px-2 text-sm space-y-1 font-medium lg:px-4">
              <Link
                to="/admin/dashboard"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname === "/admin/dashboard"
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/admin/instructors"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/instructors")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserRoundCog className="h-4 w-4" /> Instructors
              </Link>

              <Link
                to="/admin/driving-sessions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/driving-sessions")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TrafficCone className="h-4 w-4" />
                Behind the Wheel (BTW)
              </Link>

              <Link
                to="/admin/one-on-one-sessions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/one-on-one-sessions")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TimerReset className="h-4 w-4" /> 1 on 1 Sessions
              </Link>

              <Link
                to="/admin/documents"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/documents")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-4 w-4" />
                Documents
              </Link>
              <Link
                to="/admin/packages"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/packages")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Flame className="h-4 w-4" /> Packages
              </Link>
              <Link
                to="/admin/bookkeeping"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/bookkeeping")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <DollarSign className="h-4 w-4" /> Bookkeeping
              </Link>
              <Link
                to="/admin/pending-students"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/pending-students")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserCog className="h-4 w-4" /> Pending Students
              </Link>
              <Link
                to="/admin/contractors"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/contractors")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <HardHat className="h-4 w-4" /> Contractors
              </Link>
              <Link
                to="/admin/email-logs"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/email-logs")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Mail className="h-4 w-4" /> Email Logs
              </Link>

              <Link
                to="/admin/cities"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/cities")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <LandPlot className="h-4 w-4" /> Cities
              </Link>

              <Link
                to="/admin/fluentform-logs"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/fluentform-logs")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <History className="h-4 w-4" /> FluentForm Logs
              </Link>

              <Link
                to="/admin/signed-contracts"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/signed-contracts")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileText className="h-4 w-4" /> Signed Contracts
              </Link>

              <Link
                to="/admin/reschedule-submissions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/reschedule-submissions")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <CalendarCogIcon className="h-4 w-4" /> Reschedule Submissions
              </Link>

              <Link
                to="/admin/license-bundles"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/license-bundles")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <IdCard className="h-4 w-4" /> Licenses Bundles
              </Link>

              <Link
                to="/admin/calendars"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location.pathname.startsWith("/admin/calendars")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Calendar className="h-4 w-4" /> Calendars
              </Link>

              <Automation />
            </nav>
          </div>

          <div className="mt-auto p-4">{/* <ConnectToGoogle /> */}</div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
