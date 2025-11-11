import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import Spinner from "@/components/ui/spinner";
import useUserStore from "@/services/stores/userStore";
import Background from "../../../public/background.jpg";
import Logo from "@/assets/logo.png";
import {sendForgetPasswordRequest} from "@/services/admin/authService";
import { useToast } from "@/components/ui/use-toast";

const AdminRequest = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const adminLogin = useUserStore((state) => state.adminLogin);
  const errors = useUserStore((state) => state.errors);
  const loading = useUserStore((state) => state.loading);

  const { user, getUser } = useUserStore();

  const handleSubmit = async (e) => {
    e.preventDefault();

     try {
       const res = await sendForgetPasswordRequest(email);
       if (res) {
         console.log(res);         
       }
     } catch (error) {
       toast({
         title: "An error occurred: " + error,
         description: error,
       });
     } finally {
       toast({
         title: "Reset Link Sent",
         description: "Please check your email for the reset link",
       });
      //  setLoading(false);
     }
  };

  return (
    <>
      <div className="container relative h-screen flex flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <Link
          to="/login"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "absolute right-4 top-4 md:right-8 md:top-8"
          )}
        >
          Instructor Login
        </Link>
        <div
          className="relative hidden h-full flex-col bg-zinc-900 bg-blend-overlay p-10 text-white lg:flex dark:border-r"
          style={{
            backgroundImage: `url(${Background})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="relative z-20 flex items-center text-3xl tracking-wide font-medium">
            Drive Well.
          </div>
          <div className="relative z-20 mt-auto">
            <blockquote className="space-y-2">
              <p className="text-lg">
                &ldquo;Patience is something you admire in the driver behind you
                and scorn in the one ahead.&rdquo;
              </p>
              <footer className="text-sm">Mac McCleary</footer>
            </blockquote>
          </div>
        </div>
        <div className="lg:p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
            <div className="flex flex-col space-y-2 text-center">
              <div className="flex items-center gap-x-4 justify-center mb-4">
                <img src={Logo} className="block md:hidden h-32 w-32" />
                {/* <h2 className="text-2xl">Drive Well</h2> */}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Reset Admin Password
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter your email below to confirm
              </p>
            </div>
            {errors.message && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  {errors.message || "An error occurred"}
                </AlertDescription>
              </Alert>
            )}
            <div className={cn("grid gap-6")}>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-2">
                  <div className="grid gap-1">
                    <Label className="sr-only" htmlFor="email">
                      Email
                    </Label>
                    <Input
                      id="email"
                      placeholder="name@example.com"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect="off"
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full mt-4">
                    {loading ? (
                      <Spinner size={24} className="mx-auto" />
                    ) : (
                      "Send Password Link"
                    )}
                  </Button>
                </div>
              </form>
            </div>
            <p className="px-8 text-center text-sm text-muted-foreground">
              By clicking continue, you agree to our{" "}
              <Link
                to="/terms"
                className="underline underline-offset-4 hover:text-primary"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy"
                className="underline underline-offset-4 hover:text-primary"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminRequest;
