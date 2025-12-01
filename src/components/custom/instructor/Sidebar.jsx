import { Link, useLocation } from "react-router-dom";
import {
  Calendar,
  FileStack,
  GraduationCap,
  Home,
  TimerReset,
  TrafficCone,
  IdCard,
  UserCog,
  WalletCards,
} from "lucide-react";

import useUserStore from "@/services/stores/userStore";
import Logo from "@/assets/logo.png";

const Sidebar = () => {
  const location = useLocation();
  const { user } = useUserStore();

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
                to="/instructor/dashboard"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname === "/instructor/dashboard"
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Link>

              <Link
                to="/instructor/calendar"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/calendar")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Calendar className="h-4 w-4" />
                Calendar
              </Link>

              <Link
                to="/instructor/students"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/students")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <GraduationCap className="h-4 w-4" /> Students
              </Link>

              <Link
                to="/instructor/driving-sessions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/driving-sessions")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TrafficCone className="h-4 w-4" />
                Driving Sessions (BTW)
              </Link>

              <Link
                to="/instructor/one-on-one-sessions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith(
                    "/instructor/one-on-one-sessions"
                  )
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <TimerReset className="h-4 w-4" /> 1 on 1 Sessions
              </Link>

              <Link
                to="/instructor/documents"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/documents")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <FileStack className="h-4 w-4" /> Documents
              </Link>

              <Link
                to="/instructor/pending-students"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/pending-students")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <UserCog className="h-4 w-4" /> Pending Students
              </Link>

              <Link
                to="/instructor/signed-contracts"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/signed-contracts")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <WalletCards className="h-4 w-4" />
                Signed Contracts
              </Link>

              <Link
                to="/instructor/licenses"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary dark:hover:text-blue-400 ${
                  location.pathname.startsWith("/instructor/licenses")
                    ? "bg-muted dark:bg-gray-800 text-primary dark:text-blue-400"
                    : "text-muted-foreground dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <IdCard className="h-4 w-4" />
                Licenses
              </Link>
            </nav>
          </div>

          {/* <div className="mt-auto p-4">
            <Card>
              <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle>Upgrade to Pro</CardTitle>
                <CardDescription>
                  Unlock all features and get unlimited access to our support
                  team.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full">
                  Upgrade
                </Button>
              </CardContent>
            </Card>
          </div> */}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
