
import {
  Bell,
  CheckCircle,
  CircleUser,
  Home,
  LineChart,
  Menu,
  Package,
  Package2,
  Search,
  ShoppingCart,
  Users,
  XCircle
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
import { Link } from "react-router-dom";
export function FailureAssign() {
  return (
    <div className="grid min-h-screen w-full place-items-center bg-muted/20 p-6">
      <div className="text-center">
        <XCircle className="text-red-500 w-16 h-24 mx-auto" />
        <h1 className="mt-4 text-4xl font-bold text-primary">Failure</h1>
        <p className="mt-6 text-xl text-muted-foreground">
          There was an issue updating the student assignment. Please try again.
        </p>
      </div>
    </div>
  );
}
