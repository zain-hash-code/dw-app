import { useEffect, useState } from "react";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Check, ChevronsUpDown } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  createStudent,
  fetchStudent,
  updateStudent,
  syncStudentPackages,
  processCheckRevenueStatus,
} from "@/services/admin/studentService";
import { fetchInstructors } from "@/services/admin/instructorService";
import Spinner from "@/components/ui/spinner";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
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
import { MultiSelect } from "@/components/ui/multi-select";
import { MultiPackages } from "@/components/ui/multi-packages";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

// Removed fetchPackages import - using hardcoded packages like instructor module
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getInstructorsAndContractors } from "../../../services/admin/instructorService";

const UpdateStudent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(id);
  const [packages, setPackages] = useState([]);
  const [initialPackages, setInitialPackages] = useState([]);
  const [openPackage, setOpenPackage] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [openInstructor, setOpenInstructor] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [hasPaid, setHasPaid] = useState(false);
   const [isSyncing, setIsSyncing] = useState(false);

  const [showPaymentCheckbox, setShowPaymentCheckbox] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [revenueCount, setRevenueCount] = useState(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [showConfirmButton, setShowConfirmButton] = useState(false);
  const [revenueStatus, setRevenueStatus] = useState(null);
  
  // Get instructor_id from URL parameters (for create mode from ViewInstructor page)
  const instructorIdFromUrl = searchParams.get('instructor_id');
  const formSchema = z.object({
    first_name: z
      .string()
      .min(2, { message: "First name must be at least 2 characters." }),
    last_name: z
      .string()
      .min(2, { message: "Last name must be at least 2 characters." }),
    email: z.string().email({ message: "Invalid email address." }),
    phone: z.string().optional(),
    date_of_birth: z.string().optional(),
    learner_permit_number: z.string(),
    guardian_name: z.string().optional(),
    middle_name: z.string().optional(),
    issue_date: z.string().optional(),
    instructor_id: z.string().optional(),
    certificate_number: z.string().optional(),
    permit_expiration_date: z.string().optional(),
    city: z.string().optional(),
    zip_code: z.string().optional(),
    payment_method: z.array(z.string()).optional(),
  });

  console.log(selectedPackages);

  // Hardcoded package types from backend PackageTypeChoices (same as instructor module)
  const PACKAGE_TYPES = [
    { id: "TeenBTW", name: "Teen Behind the Wheel", price: "500.00" },
    { id: "AdultBTW", name: "Adult Behind the Wheel", price: "500.00" },
    { id: "ReExamLessons", name: "Re-Exam Lessons", price: "100.00" },
    { id: "Refresher", name: "Refresher Course", price: "300.00" },
    { id: "OneOnOne", name: "One-on-One Lessons", price: "300.00" },
  ];

  const handleInstructorChange = (instructorId) => {
    console.log(instructorId);
    setSelectedInstructor(instructorId);
    setValue("instructor_id", instructorId);
    setOpenInstructor(false);
  };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      learner_permit_number: "",
      guardian_name: "",
      middle_name: "",
      issue_date: "",
      instructor_id: "",
      certificate_number: "",
      permit_expiration_date: "",
      city: "",
      zip_code: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Set hardcoded packages (same as instructor module)
        setPackages(PACKAGE_TYPES);

        if (isEdit) {
          const result = await fetchStudent(id);
          console.log('📥 Student data received:', result);
          if (result) {
            reset({
              first_name: result.first_name,
              last_name: result.last_name,
              email: result.email,
              phone: result.phone || "",
              date_of_birth: result.date_of_birth
                ? format(new Date(result.date_of_birth), "yyyy-MM-dd")
                : "",
              learner_permit_number: result.permit_number || "", // Fixed: use permit_number from API
              guardian_name: result.guardian_name || "",
              middle_name: result.middle_name || "",
              issue_date: result.permit_issue_date // Fixed: use permit_issue_date from API
                ? format(new Date(result.permit_issue_date), "yyyy-MM-dd")
                : "",
              instructor_id: result.instructor_id || "",
              certificate_number: result.certificate_number || "",
              permit_expiration_date: result.permit_expiration_date
                ? format(new Date(result.permit_expiration_date), "yyyy-MM-dd")
                : "",
              city: result.city || "",
              zip_code: result.zip_code || "",
            });

            // Mark the selected packages - use package_type instead of id
            if (result.packages) {
              const selectedPkgTypes = result.packages.map((pkg) => pkg.package_type);
              setSelectedPackages(selectedPkgTypes);
              setInitialPackages(selectedPkgTypes);
              console.log('📦 Selected package types:', selectedPkgTypes);
            }

            setSelectedInstructor(result.instructor_id);

            // Handle payment methods - use payment_methods array from API
            if (result.payment_methods && Array.isArray(result.payment_methods)) {
              setSelectedPaymentMethods(result.payment_methods);
              console.log('💳 Selected payment methods:', result.payment_methods);
            }
          }
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        setIsLoadingData(false);
      }
    };

    const getInstructors = async () => {
      try {
        const result = await getInstructorsAndContractors();
        console.log(result);

        const instructorsData = result.map((item) => ({
          id: item.id,
          user_id: item.user_id,
          name: item.user.name,
          email: item.user.email,
          phone_number: item.phone_number || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
        }));
        setInstructors(instructorsData);
        
        // Auto-select instructor if provided in URL parameters (for create mode from ViewInstructor)
        if (instructorIdFromUrl && !isEdit) {
          console.log('🎯 Auto-selecting instructor from URL:', instructorIdFromUrl);
          const matchingInstructor = instructorsData.find(inst => inst.id === instructorIdFromUrl);
          if (matchingInstructor) {
            setSelectedInstructor(matchingInstructor.user_id);
            setValue("instructor_id", matchingInstructor.user_id);
            console.log('✅ Auto-selected instructor:', matchingInstructor.name);
            toast({
              title: "Instructor Pre-selected",
              description: `${matchingInstructor.name} has been automatically selected.`,
            });
          } else {
            console.warn('⚠️ Instructor not found for ID:', instructorIdFromUrl);
          }
        }
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
      }
    };

    getInstructors();
    fetchData();
  }, [id, reset, isEdit, instructorIdFromUrl]);

  const handlePaymentMethodsChange = (value) => {
    console.log();
    setSelectedPaymentMethods(value);
  };

   const handleSyncPackages = () => {
    setIsDialogOpen(true);
    setShowConfirmButton(false);
    setRevenueCount(null);
  };

   const checkRevenueStatus = async () => {
     setIsCheckingStatus(true);
     try {
       const result = await processCheckRevenueStatus(id);
       if (typeof result === 'object' && 'message' in result && 'success' in result) {
         // Handle the case where the API returns an object with message and success
         setRevenueStatus(result.message);
         setShowConfirmButton(result.success);
       } else if (typeof result === 'number') {
         // Handle the case where the API returns a number directly
         setRevenueCount(result);
         setShowConfirmButton(result > 0);
       } else {
         throw new Error('Unexpected response format');
       }
     } catch (error) {
       console.error("Failed to check revenue status", error);
       toast({
         title: "Error",
         description: "Failed to check revenue status.",
         variant: "destructive",
       });
     } finally {
       setIsCheckingStatus(false);
     }
   };

  const confirmSyncPackages = async () => {
    setIsSyncing(true);
    try {
      await syncStudentPackages(id, selectedPackages);
      toast({
        title: "Success",
        description: "Packages synced successfully.",
      });
    } catch (error) {
      console.error("Failed to sync packages", error);
      toast({
        title: "Error",
        description: "Failed to sync packages.",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
      setIsDialogOpen(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    
    // Prepare packages data for Django API (same format as instructor module)
    const packagesData = selectedPackages.map(pkgId => {
      const pkg = PACKAGE_TYPES.find(p => p.id === pkgId);
      return {
        package_type: pkgId, // Use the ID which is the package_type value
        price: pkg?.price || "0.00"
      };
    });
    
    data.packages = packagesData;
    data.has_paid = hasPaid; // Add hasPaid to form data
    
    // Add payment methods with mapping (same as instructor module)
    if (selectedPaymentMethods && selectedPaymentMethods.length > 0) {
      // Map UI payment methods to backend expected values
      const mappedPaymentMethods = selectedPaymentMethods.map(method => {
        switch (method) {
          case "Square Up":
            return "Square";
          case "Cheque":
            return "Check";
          case "Manual":
            return "Cash";
          case "By Hand": // Keep for backward compatibility
            return "Cash";
          default:
            return method; // Venmo, Zelle, etc. remain the same
        }
      });
      data.payment_method = mappedPaymentMethods;
    }
    try {
      let response;
      if (isEdit) {
        response = await updateStudent(id, data);
        toast({
          title: "Success",
          description: "Student updated successfully.",
        });
      } else {
        response = await createStudent(data);
        toast({
          title: "Success",
          description: "Student created successfully.",
        });
      }
      
      // Navigate back to instructor view if coming from instructor page, otherwise go to students list
      if (instructorIdFromUrl && !isEdit) {
        navigate(`/admin/instructors/view/${instructorIdFromUrl}`);
      } else {
        navigate("/admin/students");
      }
    } catch (error) {
      console.error("Failed to create/update student", error);
      toast({
        title: "Error",
        description: "Failed to create/update student.",
        variant: "destructive",
      });
    } finally {
      setLoading(false); // Set loading to false when submission ends
    }
  };

  const errorMessages = Object.entries(errors).map(([field, error]) => (
    <div key={field} style={{ marginBottom: "10px", color: "red" }}>
      <span>
        {field.charAt(0).toUpperCase() + field.slice(1)}:{" "}
        {error.message || "Invalid input"}
      </span>
    </div>
  ));

  if (isLoadingData) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card className="xl:col-span-2">
                <CardHeader className="flex">
                  <div className="flex items-center justify-between">
                    <div className="grid gap-2">
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-2">
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-10 w-full mt-2" />
                    </div>
                    <div className="col-span-4 mt-4 flex justify-end">
                      <Skeleton className="h-10 w-24" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex">
                <div className="flex items-center justify-between">
                  <div className="grid gap-2">
                    <div>
                      <CardTitle>
                        {isEdit ? "Edit Student" : "Create Student"}
                      </CardTitle>
                    </div>
                    <CardDescription>
                      {isEdit
                        ? "Update the student details below."
                        : "Fill in the form below to create a new student."}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  {errors.exampleRequired && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>
                        {errors.exampleRequired.message}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="grid grid-cols-4 gap-4"
                >
                  {/* First Name */}
                  <div className="col-span-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      {...register("first_name")}
                      placeholder="First Name"
                      id="first_name"
                      required
                    />
                  </div>

                  {/* Middle Name */}
                  <div className="col-span-2">
                    <Label htmlFor="first_name">Middlename (optional)</Label>
                    <Input
                      {...register("middle_name")}
                      placeholder="Middlename"
                      id="middle_name"
                    />
                  </div>
                  {/* Last Name */}
                  <div className="col-span-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      {...register("last_name")}
                      placeholder="Last Name"
                      id="last_name"
                      required
                    />
                  </div>

                  {/* Learner Permit Number */}
                  <div className="col-span-2">
                    <Label htmlFor="learner_permit_number">
                      Learner's Permit Number
                    </Label>
                    <Input
                      {...register("learner_permit_number")}
                      placeholder="Learner's Permit Number"
                      required
                      id="learner_permit_number"
                    />
                  </div>

                  {/* Issue Date */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="phone">Permit Issue Date</Label>
                    <Input
                      {...register("issue_date")}
                      type="date"
                      placeholder="Issue Date"
                      id="issue_date"
                    />
                  </div>

                  {/* Expiry Date */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="phone">Permit Expiration Date</Label>
                    <Input
                      {...register("permit_expiration_date")}
                      type="date"
                      placeholder="Permit Expiration Date"
                      id="permit_expiration_date"
                    />
                  </div>

                  {/* Date of Birth */}
                  <div className="col-span-2">
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      {...register("date_of_birth")}
                      type="date"
                      placeholder="Date of Birth"
                      id="date_of_birth"
                    />
                  </div>

                  {/* Phone */}
                  <div className="col-span-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      {...register("phone")}
                      placeholder="Phone"
                      id="phone"
                    />
                  </div>

                  {/* Email */}
                  <div className="col-span-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      {...register("email")}
                      placeholder="Email"
                      required
                      type="email"
                      id="email"
                    />
                  </div>

                  {/* City */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="city">City</Label>
                    <Input {...register("city")} placeholder="City" id="city" />
                  </div>

                  {/* Zip Code */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="zip_code">Zip Code</Label>
                    <Input
                      {...register("zip_code")}
                      placeholder="Zip Code"
                      id="zip_code"
                    />
                  </div>

                  {/* Guardian Name */}
                  <div className="col-span-2">
                    <Label htmlFor="guardian_name">Guardian Name</Label>
                    <Input
                      {...register("guardian_name")}
                      placeholder="Guardian Name"
                      id="guardian_name"
                    />
                  </div>

                  {/* Instructor Combobox */}
                  <div className="col-span-2">
                    <Label htmlFor="instructor_id">Instructor *</Label>
                    <Popover
                      open={openInstructor}
                      onOpenChange={setOpenInstructor}
                      className="w-full"
                      required
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openInstructor}
                          className="w-full justify-between"
                        >
                          {selectedInstructor
                            ? instructors.find(
                                (instructor) =>
                                  instructor.user_id === selectedInstructor
                              )?.name
                            : "Select instructor..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        side="bottom"
                        align="left"
                        className="w-full max-h-[300px] overflow-auto p-0"
                      >
                        <Command>
                          <CommandInput placeholder="Search instructor..." />
                          <CommandEmpty>No instructor found.</CommandEmpty>
                          <CommandGroup>
                            <CommandList>
                              {instructors.map((instructor) => (
                                <CommandItem
                                  key={instructor.user_id}
                                  value={instructor.name}
                                  onSelect={() =>
                                    handleInstructorChange(instructor.user_id)
                                  }
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedInstructor === instructor.user_id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  <h4>
                                    {instructor.name}{" "}
                                    <span className="text-black/40">
                                      ({instructor.license_number})
                                    </span>
                                  </h4>
                                </CommandItem>
                              ))}
                            </CommandList>
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <input
                      type="hidden"
                      {...register("instructor_id")}
                      value={selectedInstructor}
                    />
                  </div>
                  {errors.exampleRequired && (
                    <span>This field is required</span>
                  )}

                  {/* Certificate Number */}
                  <div className="col-span-2">
                    <Label htmlFor="certificate_number">
                      DTS B (Certificate Number)
                    </Label>
                    <Input
                      {...register("certificate_number")}
                      placeholder="DTS B (Certificate Number)"
                      id="certificate_number"
                    />
                  </div>

                  {/* Packages MultiSelect */}
                  <div className="col-span-4 md:col-span-2 space-y-4">
                    <div>
                      <Label htmlFor="packages">Packages</Label>
                      <MultiPackages
                        options={packages.map((pkg) => ({
                          value: pkg.id,
                          label: `${pkg.name} - $${pkg.price}`,
                        }))}
                        onValueChange={(value) => {
                          setSelectedPackages(value);
                          setShowPaymentCheckbox(
                            JSON.stringify(initialPackages) !==
                              JSON.stringify(value)
                          );
                        }}
                        placeholder="Select packages..."
                        defaultValue={selectedPackages}
                      />
                    </div>
                  </div>

                  {/* Add payment methods */}
                  <div className="col-span-4 md:col-span-2 space-y-4">
                    <div>
                      <Label htmlFor="payment_method">Payment Method</Label>
                      <MultiSelect
                        options={[
                          { value: "Venmo", label: "Venmo" },
                          { value: "Zelle", label: "Zelle" },
                          { value: "Square Up", label: "Credit Card" },
                          { value: "Cheque", label: "Cheque" },
                          { value: "Manual", label: "Manual (by hand)" },
                        ]}
                        onValueChange={(value) => {
                          handlePaymentMethodsChange(value);
                        }}
                        placeholder="Select payment method..."
                        defaultValue={selectedPaymentMethods}
                      />
                    </div>
                  </div>

                  {/* Payment Checkbox - moved outside for better mobile layout */}
                  {showPaymentCheckbox && (
                    <div className="col-span-4 flex items-center gap-2">
                      <Checkbox
                        id="hasPaid"
                        checked={hasPaid}
                        onCheckedChange={(checked) => setHasPaid(checked)}
                      />
                      <Label htmlFor="hasPaid">
                        Payment received through Zelle, Venmo, or Square
                        (Note: This action will not generate a new Revenue
                        entry).
                      </Label>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="col-span-4 mt-4 flex justify-end gap-2">
                    {isEdit && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleSyncPackages}
                        disabled={isSyncing}
                      >
                        {isSyncing ? <Spinner size={24} /> : "Sync Packages"}
                      </Button>
                    )}
                    <Button type="submit" disabled={loading}>
                      {loading ? <Spinner size={24} /> : "Submit"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sync Packages</DialogTitle>
            <DialogDescription>
              Check the status to see how many revenue entries will be created.
            </DialogDescription>
          </DialogHeader>
          {revenueCount !== null && (
            <p>Number of revenue entries to be created: {revenueCount}</p>
          )}
          {revenueStatus && <p>{revenueStatus}</p>}
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            {!showConfirmButton ? (
              <Button onClick={checkRevenueStatus} disabled={isCheckingStatus}>
                {isCheckingStatus ? <Spinner size={24} /> : "Check Status"}
              </Button>
            ) : (
              <Button onClick={confirmSyncPackages} disabled={isSyncing}>
                {isSyncing ? <Spinner size={24} /> : "Confirm"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UpdateStudent;