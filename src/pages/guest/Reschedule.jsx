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
import { Check, ChevronsUpDown, SquareArrowOutUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  submitRescheduleRequest,
  fetchPackages,
  fetchInstructorsAndContractors,
} from "@/services/guest/rescheduleService";
// import { } from "@/services/guest/rescheduleService";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import Logo from "@/assets/logo-removebg-preview.png";
import { useNavigate } from "react-router-dom";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { FormControl } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Reschedule() {
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [date, setDate] = useState(null);
  const [selectedStartTime, setSelectedStartTime] = useState(null);
  const [selectedEndTime, setSelectedEndTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (packages.length > 0) return;

    

    const getInstructorsAndContractors = async () => {
      try {
        const result = await fetchInstructorsAndContractors();
        const modifiedResult = Array.isArray(result) ? result.map(instructor => {
          if (instructor.user.name.includes('Salman')) {
            return {
              ...instructor,
              user: {
                ...instructor.user,
                name: 'Sal'
              }
            };
          }
          return instructor;
        }) : [];
        setInstructors(modifiedResult);
      } catch (error) {
        console.error("Failed to fetch instructors and contractors", error);
        setInstructors([]);
      }
    };

    getInstructorsAndContractors();
  }, [packages.length, instructors.length]);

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

    if (!phone.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please enter your phone number.",
      });
      return;
    }

    if (!selectedPackage) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select a package.",
      });
      return;
    }

    // if (!selectedInstructor) {
    //   toast({
    //     variant: "destructive",
    //     title: "Missing Information",
    //     description: "Please select an instructor.",
    //   });
    //   return;
    // }

    if (!date) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select your preferred date.",
      });
      return;
    }

    if (!selectedStartTime) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select your preferred start time.",
      });
      return;
    }

    try {
      setLoading(true);
      const requestData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        packageName: selectedPackage?.name,
        instructorId: selectedInstructor?.id,
        preferredDate: date ? format(date, "yyyy-MM-dd") : null,
        preferredStartTime: selectedStartTime,
        preferredEndTime: selectedEndTime,
      };

      const response = await submitRescheduleRequest(requestData);

      // Navigate based on the response
      if (response.requiresPayment) {
        navigate("/reschedule/" + response.form_token);
      } else {
        navigate("/thank-you");
      }

      // Clear form after successful submission
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setSelectedPackage(null);
      setSelectedInstructor(null);
      setDate(null);
      setSelectedStartTime(null);
      setSelectedEndTime(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description:
          "There was a problem submitting your request. Please try again. " +
          error.error,
      });
      console.error("Failed to submit reschedule request", error);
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

        <div className="flex flex-col bg-white border  mb-6 border-stone-200 shadow-sm rounded-xl dark:bg-neutral-800 dark:border-neutral-700">
          {/* Header */}
          <div className="py-3 px-5 border-b border-stone-200 dark:border-neutral-700">
            <h2 className="text-2xl font-semibold text-stone-800 dark:text-neutral-200">
              Reschedule Request
            </h2>
            <p className="text-sm text-stone-500 dark:text-neutral-400 mt-1">
              Please fill out your information below to request rescheduling
            </p>
          </div>

          {/* Body */}
          <div className="py-5 space-y-5">
            {/* Personal Information Section */}
            <div>
              <div className="px-5 border-b border-stone-200 dark:border-neutral-700 mb-3">
                <h3 className="block text-base font-semibold text-stone-800 dark:text-neutral-200">
                  Personal Information
                </h3>
                <p className="text-sm text-stone-500 dark:text-neutral-400 mb-3">
                  Enter your name as it appears on your account.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 px-5 sm:gap-5">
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

            {/* Contact Information */}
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
                    Phone Number
                  </Label>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>
            </div>

            {/* Appointment Details */}
            <div>
              <div className="px-5 border-y pt-3 border-stone-200 dark:border-neutral-700 mb-3">
                <h3 className="block mb-3 text-base font-semibold text-stone-800 dark:text-neutral-200">
                  Appointment Details
                </h3>
                <p className="text-sm text-stone-500 dark:text-neutral-400 mb-3">
                  Select your current package, current instructor and current
                  session time that you&apos;re requesting to reschedule.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 px-5 sm:gap-5">
                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    Select Package
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between h-9"
                      >
                        {selectedPackage?.name || "Select a package..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search packages..." />
                        <CommandEmpty>No package found.</CommandEmpty>
                        <CommandGroup>
                          <CommandList>
                            {[
                              "Re-Examination for Permit Test", 
                              "One-on-One",
                              "One Class 75 mins",
                              "Behind The Wheel"
                            ].map((packageName) => (
                              <CommandItem
                                key={packageName}
                                onSelect={() => setSelectedPackage({name: packageName})}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedPackage?.name === packageName
                                      ? "opacity-100" 
                                      : "opacity-0"
                                  )}
                                />
                                {packageName}
                              </CommandItem>
                            ))}
                          </CommandList>
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label className="block mb-2 text-sm font-medium text-stone-800 dark:text-neutral-200">
                    Select Instructor
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between h-9"
                      >
                        {selectedInstructor?.name || "Select an instructor..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search instructors..." />
                        <CommandEmpty>No instructor found.</CommandEmpty>
                        <CommandGroup>
                          <CommandList>
                            <CommandItem
                              onSelect={() => setSelectedInstructor(null)}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedInstructor === null
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              None
                            </CommandItem>
                            {Array.isArray(instructors) &&
                              instructors.map((instructor) => (
                                <CommandItem
                                  key={instructor.id}
                                  onSelect={() =>
                                    setSelectedInstructor(instructor.user)
                                  }
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedInstructor?.id ===
                                        instructor.user.id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {instructor.user.name}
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

            {/* Date and Time Selection */}
            <div>
              <div className="px-5 border-stone-200 dark:border-neutral-700 mb-3">
                <p className="text-sm text-stone-500 dark:text-neutral-400 mb-3">
                  Enter the original session date/time you want to cancel - not the new date you’d like to reschedule for.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 px-5 sm:gap-5">
                <div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal h-9",
                          !date && "text-muted-foreground"
                        )}
                      >
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        disabled={(date) => {
                         try {
                            // Only disable dates before today
                            const today = new Date();
                            today.setHours(0, 0, 0, 0); // Reset time to start of day
                            return date < today;
                          } catch (error) {
                            console.error("Error in calendar date validation:", error);
                            return true; // Disable date if there's an error
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      onChange={(e) => setSelectedStartTime(e.target.value)}
                      className="h-9"
                      value={selectedStartTime || ""}
                    />
                    <span className="text-sm text-stone-500">to</span>
                    <Input
                      type="time"
                      onChange={(e) => setSelectedEndTime(e.target.value)}
                      className="h-9"
                      value={selectedEndTime || ""}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4 px-5">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="py-2 px-4 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:pointer-events-none dark:focus:outline-none dark:focus:ring-1 dark:focus:ring-gray-600"
              >
                {loading ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <footer className="h-[92px] sm:h-[64px] inset-x-0 z-50 ">
        <div className="w-full max-w-5xl pb-3 mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex flex-wrap justify-center items-center whitespace-nowrap gap-3">
            <li className="inline-flex items-center relative text-xs text-gray-500 pe-3.5 last:pe-0 last:after:hidden after:absolute after:top-1/2 after:end-0 after:inline-block after:size-[3px] after:bg-gray-400 after:rounded-full after:-translate-y-1/2 dark:text-neutral-500 dark:after:bg-neutral-600">
              © 2024 Drive Well Driving School.
            </li>
            <li className="inline-flex items-center relative text-xs text-gray-500 pe-3.5 last:pe-0 last:after:hidden after:absolute after:top-1/2 after:end-0 after:inline-block after:size-[3px] after:bg-gray-400 after:rounded-full after:-translate-y-1/2 dark:text-neutral-500 dark:after:bg-neutral-600">
              <a
                className="text-xs text-gray-500 flex items-center underline-offset-4 hover:underline hover:text-gray-800 focus:outline-none focus:underline focus:text-gray-800 dark:text-neutral-500 dark:hover:text-neutral-200 dark:focus:text-neutral-200"
                href="https://www.drivewelldrivingschool.com/"
                target="_blank"
              >
                Main Site{" "}
                <SquareArrowOutUpRight className="w-3 h-3 ml-2 text-gray-500" />
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </AuroraBackground>
  );
}

function generateTimeSlots() {
  const slots = [];
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 60; j += 30) {
      const hour = i.toString().padStart(2, "0");
      const minute = j.toString().padStart(2, "0");
      slots.push(`${hour}:${minute}`);
    }
  }
  return slots;
}
