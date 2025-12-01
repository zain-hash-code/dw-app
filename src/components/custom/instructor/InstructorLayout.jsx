import { ThemeProvider } from "@/context/ThemeContext";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";

const InstructorLayout = ({ children }) => {
  return (
    <ThemeProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          {children}
        </div>
      </div>
    </ThemeProvider>
  );
};

export default InstructorLayout;

