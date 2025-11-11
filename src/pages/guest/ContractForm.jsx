import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import Logo from "@/assets/logo-removebg-preview.png";
import { useNavigate } from "react-router-dom";
import {
  verifyContractRequest,
  getCities,
} from "@/services/guest/signedContractService";
import Spinner from "@/components/ui/spinner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuroraBackground } from "@/components/ui/aurora-background";

export default function ContractForm() {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadCities = async () => {
      try {
        const citiesData = await getCities();

        setCities(
          citiesData.data.map((city) => ({
            value: city.id,
            label: city.name,
          }))
        );
      } catch (error) {
        console.error("Failed to load cities", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load cities. Please try again later.",
        });
      }
    };

    loadCities();
  }, []);

  const handleSubmit = async () => {
    // Detailed field validation
    if (!firstName.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please enter your first name.",
      });
      return;
    }

    if (!lastName.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please enter your last name.",
      });
      return;
    }

    if (!email.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please enter your email address.",
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast({
        variant: "destructive",
        title: "Invalid Email",
        description: "Please enter a valid email address.",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await verifyContractRequest({
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        city: selectedCity,
      });

      if (response.success) {
        toast({
          title: "Success",
          description: "Contract request verified successfully.",
        });

        // Redirect to contract form
        window.location.href = response.embed_src;
      } else {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: response.message || "Failed to verify contract request.",
        });
      }

      // Clear form after submission
      setFirstName("");
      setMiddleName("");
      setLastName("");
      setEmail("");
      setSelectedCity(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description:
          error.message ||
          "There was a problem submitting your request. Please try again.",
      });
      console.error("Failed to submit request", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuroraBackground>
      <div className="w-full max-w-4xl px-4 pt-8 relative z-10">
        <div className="flex justify-center mb-4">
          <img src={Logo} alt="Logo" className="h-36 w-36 object-contain" />
        </div>

        <div className="flex flex-col bg-white border mb-6 border-stone-200 shadow-sm rounded-xl dark:bg-neutral-800 dark:border-neutral-700">
          <div className="py-3 px-5 border-b border-stone-200 dark:border-neutral-700">
            <h2 className="text-2xl font-semibold text-stone-800 dark:text-neutral-200">
              Student Information
            </h2>
            <p className="text-sm text-stone-500 dark:text-neutral-400 mt-1">
              Please fill out your information below
            </p>
          </div>

          <div className="py-5 space-y-5">
            <div>
              <div className="grid sm:grid-cols-3 gap-3 px-5 sm:gap-5">
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    First Name
                  </Label>
                  <Input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-9"
                    placeholder="Enter first name"
                  />
                </div>
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    Middle Name
                  </Label>
                  <Input
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    className="h-9"
                    placeholder="Enter middle name"
                  />
                </div>
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    Last Name
                  </Label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="h-9"
                    placeholder="Enter last name"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="grid sm:grid-cols-2 gap-3 px-5 sm:gap-5">
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9"
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    City
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between h-9"
                      >
                        {selectedCity
                          ? cities.find((city) => city.value === selectedCity)
                              ?.label
                          : "Select a city..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search cities..." />
                        <CommandEmpty>No city found.</CommandEmpty>
                        <CommandGroup>
                          <CommandList>
                            {Array.isArray(cities) &&
                              cities.map((city) => (
                                <CommandItem
                                  key={city.value}
                                  onSelect={() => setSelectedCity(city.value)}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedCity === city.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {city.label}
                                </CommandItem>
                              ))}
                          </CommandList>
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 px-5">
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="py-2 px-4 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:pointer-events-none dark:focus:outline-none dark:focus:ring-1 dark:focus:ring-gray-600"
              >
                {loading ? <Spinner className="mr-2" /> : null}
                Submit
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
}
