import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate, useParams } from "react-router-dom";
import {
  processPayment,
  verifyRescheduleRequest,
} from "@/services/guest/rescheduleService";
import { useEffect, useState, useRef } from "react";
import { useToast } from "@/components/ui/use-toast";
import { loadSquareScript } from "@/services/square/squareup";
import {
  Loader2,
  AlertCircle,
  RefreshCw,
  ShieldOff,
  CheckCircle,
  CreditCard,
  DollarSign,
} from "lucide-react";
import Logo from "@/assets/logo.png";

export function Payment() {
  const { token } = useParams();
  const [error, setError] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [card, setCard] = useState(null);
  const cardRef = useRef(null);

  const [isVerified, setIsVerified] = useState(false);
  const [userData, setUserData] = useState(null);
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const { toast } = useToast();

  // Generate a unique ID for the card container
  const uniqueCardContainerIdRef = useRef(`card-container-squareup`);

  // Square configuration
  const appId = import.meta.env.VITE_SQUARE_APP_ID;
  const locationId = import.meta.env.VITE_SQUARE_LOCATION_ID;

  const navigate = useNavigate();

  // Initialize Square on component mount
  useEffect(() => {
    const initializeSquare = async () => {
      try {
        if (cardRef.current) {
          return;
        }

        // Check if the container element exists
        const containerElement = document.getElementById(
          uniqueCardContainerIdRef.current
        );
        if (!containerElement) {
          console.log("Waiting for container element...");
          return; // Exit if element doesn't exist yet
        }

        // Load Square script
        await loadSquareScript();

        // Wait for Square to be fully loaded
        if (!window.Square) {
          throw new Error("Square SDK not loaded");
        }

        // Initialize payments
        const payments = await window.Square.payments(appId, locationId);
        const cardInstance = await payments.card();
        await cardInstance.attach(`#${uniqueCardContainerIdRef.current}`);

        cardRef.current = cardInstance;
        setCard(cardInstance);
      } catch (error) {
        console.error("Failed to initialize Square:", error);
        setError(true);
        toast({
          title: "Error",
          description:
            "Failed to initialize payment system. Please refresh the page.",
        });
      }
    };

    // Set up a mutation observer to watch for the container element
    const observer = new MutationObserver((mutations, obs) => {
      if (document.getElementById(uniqueCardContainerIdRef.current)) {
        initializeSquare();
        obs.disconnect(); // Stop observing once we find the element
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Initial check in case the element is already there
    initializeSquare();

    // Cleanup function
    return () => {
      observer.disconnect();
      if (cardRef.current) {
        cardRef.current.destroy();
        cardRef.current = null;
      }
    };
  }, []); // Empty dependency array ensures it only runs once

  const tokenize = async (paymentMethod) => {
    const tokenResult = await paymentMethod.tokenize();
    if (tokenResult.status === "OK") {
      return tokenResult.token;
    }
    // throw new Error(`Tokenization failed: ${tokenResult.status}`);
  };

  const verifyBuyer = async (payments, paymentToken, intent) => {
    // console.log("userData", userData);
    const verificationDetails = {
      amount: (userData.package_price * 100).toString(),
      billingContact: {
        givenName: userData.first_name,
        familyName: userData.last_name,
        email: userData.email,
        phone: userData.phone,
        // addressLines: [userData.address],
        // city: userData.city,
        // state: userData.state,
        countryCode: "US",
      },
      currencyCode: "USD",
      intent: intent,
    };
    console.log("verificationDetails", verificationDetails);

    try {
      const verificationResults = await payments.verifyBuyer(
        paymentToken,
        verificationDetails
      );
      return verificationResults.token;
    } catch (error) {
      console.error("Error verifying buyer:", error);
      throw new Error("Failed. Please try again.");
    }
  };

  const handlePayment = async (event) => {
    event.preventDefault();

    if (!cardRef.current) {
      toast({
        title: "Error",
        description: "Payment system not initialized. Please try again.",

        duration: 5000,
      });
      return;
    }

    setPaymentStatus("processing");

    // Show processing toast
    const processingToast = toast({
      title: "Processing Payment",
      description: "Please wait while we process your payment...",

      duration: 0, // Won't auto-dismiss
    });

    try {
      let verificationToken;
      const payments = window.Square.payments(appId, locationId);
      const paymentToken = await tokenize(cardRef.current);
      verificationToken = await verifyBuyer(payments, paymentToken, "CHARGE");


      await processPayment({
        sourceId: paymentToken,
        locationId,
        verificationToken,
        amount: userData.package_price,
        form_token: token,
      });

      // Dismiss processing toast
      processingToast.dismiss();

      // Show success toast
      toast({
        title: "Payment Successful",
        description: "Your payment has been processed successfully.",

        duration: 5000,
      });

      setPaymentStatus("success");

      // Navigate to thank you page
      navigate("/thank-you");
    } catch (error) {
      // Dismiss processing toast
      processingToast.dismiss();

      // Show error toast
      toast({
        title: "Payment Failed",
        description:
          error.message || "An error occurred while processing your payment.",

        duration: 5000,
      });

      console.error("Payment error:", error);
      setPaymentStatus("error");
    }
  };

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    verifyRescheduleRequest(token)
      .then((res) => {
        setIsVerified(res.status === "success");
        setAlreadyPaid(res.data.is_payment_completed);
        setUserData(res.data);
        setError(false);
      })
      .catch(() => {
        setError(true);
        setIsVerified(false);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token]);
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-8 px-4">
      <div className="mb-8">
        <img src={Logo} className="h-48 w-48" alt="Logo" />
      </div>
      <div className="w-full max-w-[600px] bg-muted/20 p-4 md:p-6">
        {isLoading ? (
          <Card className="w-full">
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">
                Loading payment details...
              </p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="w-full">
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-red-500" />
                <CardTitle className="text-2xl text-red-500">
                  Payment System Error
                </CardTitle>
              </div>
              <CardDescription className="text-base">
                We encountered an error initializing the payment system. The
                payment system is currently unavailable. Please try again later.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full py-6 text-lg"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="mr-2 h-5 w-5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : !isVerified ? (
          <Card className="w-full">
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldOff className="h-6 w-6 text-red-500" />
                <CardTitle className="text-2xl text-red-500">
                  Verification Error
                </CardTitle>
              </div>
              <CardDescription className="text-base">
                Your payment request could not be verified. Please try again or
                contact support.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full py-6 text-lg"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="mr-2 h-5 w-5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : alreadyPaid ? (
          <Card className="w-full">
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-500" />
                <CardTitle className="text-2xl text-green-500">
                  Payment Already Completed
                </CardTitle>
              </div>
              <CardDescription className="text-base">
                This payment has already been processed. No further action is
                needed.
              </CardDescription>
              <div className="mt-4">
                <Button
                  className="w-full py-6 text-lg"
                  onClick={() => (window.location.href = "/reschedule")}
                >
                  Go Back to Reschedule Page
                </Button>
              </div>
            </CardHeader>
          </Card>
        ) : (
          <Card className="w-full">
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-6 w-6 text-primary" />
                <CardTitle className="text-2xl">Payment Details</CardTitle>
              </div>
              <CardDescription className="text-base">
                Enter your card information to complete the payment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form id="payment-form" className="space-y-6">
                <div
                  id={uniqueCardContainerIdRef.current}
                  className="rounded-md border p-6"
                ></div>
                <Button
                  type="button"
                  className="w-full py-6 text-lg"
                  disabled={paymentStatus === "processing" || !card}
                  onClick={handlePayment}
                >
                  {paymentStatus === "processing" ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Pay
                      <DollarSign className="ml-1 h-5 w-5" />
                      {userData?.package_price}
                    </>
                  )}
                </Button>
                <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
                  <span>Powered by</span>
                  <a href="https://squareup.com" target="_blank">
                    <svg
                      className="LogoLockup svelte-1qhoav6"
                      aria-hidden="true"
                      target="_blank"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 3967.7 995.7"
                      width="88"
                      height="19"
                    >
                      <path
                        d="M828.4,0H166.2C74.4,0,0,74.4,0,166.2v662.2c0,91.8,74.4,166.2,166.2,166.2h662.2
                    c91.8,0,166.2-74.4,166.2-166.2V166.2C994.6,74.4,920.2,0,828.4,0z M813.8,761.3c0,29-23.5,52.5-52.5,52.5h-528
                    c-29,0-52.5-23.5-52.5-52.5v-528c0-29,23.5-52.5,52.5-52.5h528c29,0,52.5,23.5,52.5,52.5V761.3z M391.8,632.3
                    c-16.7,0-30.1-13.5-30.1-30.2V391.3c0-16.7,13.4-30.3,30.1-30.3h211.1c16.6,0,30.1,13.5,30.1,30.3V602c0,16.7-13.5,30.2-30.1,30.2
                    H391.8z M1258.3,617.9h108.6c5.4,61.5,47.1,109.5,131.2,109.5c75.1,0,121.3-37.1,121.3-93.2c0-52.5-36.2-76-101.4-91.4l-84.2-18.1
                    c-91.4-19.9-160.2-78.7-160.2-174.7c0-105.9,94.1-178.3,216.3-178.3c129.4,0,212.7,67.9,219.9,168.3h-105
                    C1592.3,293,1553.3,265,1490,265c-67,0-113.1,36.2-113.1,82.4s39.8,74.2,108.6,89.6l83.3,18.1c91.4,19.9,153.8,75.1,153.8,171.9
                    c0,123.1-92.3,196.4-224.4,196.4C1349.7,823.3,1267.4,742.8,1258.3,617.9z M2111.1,994.6V814.5l7.1-79h-7.1
                    c-24.9,56.8-77.2,87.9-148.2,87.9c-114.5,0-199.7-93.2-199.7-236.1c0-142.9,85.2-236.1,199.7-236.1c70.1,0,119.8,32.8,148.2,84.3
                    h7.1V360h94.1v634.6H2111.1z M2114.6,587.2c0-91.4-55.9-144.7-124.3-144.7s-124.3,53.3-124.3,144.7c0,91.4,55.9,144.7,124.3,144.7
                    S2114.6,678.7,2114.6,587.2z M2287.4,634.3V360h101.2v265.4c0,71.9,34.6,106.5,92.3,106.5c71,0,117.2-50.6,117.2-129.6V360h101.2
                    v454.4h-94.1v-94.1h-7.1c-22.2,60.4-71,103-146.4,103C2343.3,823.3,2287.4,754.1,2287.4,634.3z M2760.9,687.5
                    c0-85.2,59.5-134.9,165.1-141.1l125.1-8v-35.5c0-42.6-31.1-68.3-86.1-68.3c-50.6,0-80.8,25.7-88.8,62.1h-101.2
                    c10.7-92.3,87-145.6,189.9-145.6c116.3,0,187.3,49.7,187.3,145.6v317.7h-94.1v-84.3h-7.1c-21.3,55.9-65.7,93.2-150.9,93.2
                    C2818.6,823.3,2760.9,768.3,2760.9,687.5z M3051.2,631.6v-24l-102.1,7.1c-55,3.5-79.9,24-79.9,64.8c0,34.6,28.4,59.5,68.3,59.5
                    C3009.5,739,3051.2,692.9,3051.2,631.6z M3227.7,814.5V360h94.1v87h7.1c13.3-59.5,58.6-87,126-87h46.2v91.4h-57.7
                    c-65.7,0-114.5,42.6-114.5,123.4v239.6H3227.7z M3964.1,605.9h-345.3c5.3,83.4,63.9,130.5,128.7,130.5c55,0,89.6-22.2,109.2-59.5
                    H3957c-27.5,92.3-108.3,146.4-210.4,146.4c-134,0-228.1-100.3-228.1-236.1c0-135.8,96.7-236.1,229-236.1
                    c133.1,0,220.1,91.4,220.1,205C3967.7,578.4,3965.9,589.9,3964.1,605.9z M3867.4,535.8c-3.5-63-55.9-105.6-119.8-105.6
                    c-60.4,0-110.9,38.2-123.4,105.6H3867.4z"
                        fill="black"
                        className="svelte-1qhoav6"
                      ></path>
                    </svg>
                  </a>
                </div>
              </form>
              {/* {paymentStatus && (
                <div
                  className={`flex items-center justify-center gap-2 text-center text-lg ${
                    paymentStatus === "success"
                      ? "text-green-500"
                      : paymentStatus === "error"
                      ? "text-red-500"
                      : "text-blue-500"
                  }`}
                >
                  {paymentStatus === "success" ? (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Payment successful!
                    </>
                  ) : paymentStatus === "error" ? (
                    <>
                      <XCircle className="h-5 w-5" />
                      Payment failed
                    </>
                  ) : (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing payment...
                    </>
                  )}
                </div>
              )} */}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
