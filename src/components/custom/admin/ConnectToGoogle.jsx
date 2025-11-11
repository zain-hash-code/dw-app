import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { connectToGoogle } from "@/services/admin/authService";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import axios from "@/utils/axios";
import { useToast } from "@/components/ui/use-toast";


const ConnectToGoogle = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isProcessingEmails, setIsProcessingEmails] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchGoogleTokenStatus = async () => {
      try {
        const response = await axios.get("/api/admin/google-token-status");
        setIsConnected(response.data.token_exists);
      } catch (error) {
        console.error("Failed to fetch Google token status", error);
      }
    };

    fetchGoogleTokenStatus();
  }, []);

  const handleConnection = () => {
    connectToGoogle();
  };

  const handleProcessEmails = () => {
    setIsProcessingEmails(true);
    axios
      .post("/api/admin/process-emails")
      .then((response) => {
        console.log(response.data);
      })
      .finally(() => {
        setIsProcessingEmails(false);
        toast.success("Emails processed successfully");
      })
      .catch((error) => {
        console.error("Failed to process emails", error);
        toast.error("Failed to process emails");
      });
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" className="w-full items-center" disabled={false}>
          <img
            className="w-4 h-4 mr-2"
            src="https://www.svgrepo.com/show/452216/google.svg"
          />{" "}
          Connect to Google
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Connect to Google</SheetTitle>
          <SheetDescription>
            Click the button below to connect your Google account.
          </SheetDescription>
        </SheetHeader>
        <div className="flex justify-center py-4">
          <Button
            onClick={handleConnection}
            className="w-full"
            disabled={isConnected}
          >
            {isConnected ? "Connected to Google" : "Connect to Google"}
          </Button>
        </div>
        <div className="flex justify-center py-4">
          <Button onClick={handleProcessEmails} className="w-full">
            {isProcessingEmails ? "Processing Emails..." : "Sync Emails"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ConnectToGoogle;
