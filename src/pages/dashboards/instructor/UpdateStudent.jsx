import { useEffect, useState } from "react";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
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
import { Link, useNavigate, useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  CalendarIcon,
  Workflow,
  Sparkles,
  SaveAll,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  createStudent,
  fetchStudent,
  updateStudent,
} from "@/services/instructor/studentService";
import { fetchPackages } from "@/services/admin/packageService";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import Spinner from "@/components/ui/spinner";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { MultiSelect } from "@/components/ui/multi-select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { MultiPackages } from "@/components/ui/multi-packages";

const UpdateStudent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(id);
  const [packages, setPackages] = useState([]);
  const [initialPackages, setInitialPackages] = useState([]);
  const [openPackage, setOpenPackage] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [hasPaid, setHasPaid] = useState(false);
  const [showPaymentCheckbox, setShowPaymentCheckbox] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([]);

  const formSchema = z.object({
    first_name: z
      .string()
      .min(2, { message: "First name must be at least 2 characters." }),
    middle_name: z.string().optional(),
    last_name: z
      .string()
      .min(2, { message: "Last name must be at least 2 characters." }),
    email: z.string().email({ message: "Invalid email address." }).optional(),
    phone: z.string().optional(),
    date_of_birth: z.string().optional(),
    permit_number: z.string().optional(),
    permit_issue_date: z.string().optional(),
    permit_expiration_date: z.string().optional(),
    city: z.string().optional(),
    zip_code: z.string().optional(),
    guardian_name: z.string().optional(),
    certificate_number: z.string().optional(),
    status: z.string().optional(),
    hasPaid: z.boolean().optional(),
  });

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
      middle_name: "",
      last_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      permit_number: "",
      permit_issue_date: "",
      permit_expiration_date: "",
      city: "",
      zip_code: "",
      guardian_name: "",
      certificate_number: "",
      status: "Active",
    },
  });

  // Hardcoded package types from backend PackageTypeChoices
  const PACKAGE_TYPES = [
    { id: "TeenBTW", name: "Teen Behind the Wheel", price: "500.00" },
    { id: "AdultBTW", name: "Adult Behind the Wheel", price: "500.00" },
    { id: "ReExamLessons", name: "Re-Exam Lessons", price: "100.00" },
    { id: "Refresher", name: "Refresher Course", price: "300.00" },
    { id: "OneOnOne", name: "One-on-One Lessons", price: "300.00" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Set hardcoded packages
        setPackages(PACKAGE_TYPES);

        if (isEdit) {
          console.log("Fetching student with ID:", id);
          const studentData = await fetchStudent(id);
          console.log("Student data received:", studentData);
          
          reset({
            first_name: studentData.first_name || "",
            middle_name: studentData.middle_name || "",
            last_name: studentData.last_name || "",
            email: studentData.email || "",
            phone: studentData.phone || "",
            date_of_birth: studentData.date_of_birth || "",
            permit_number: studentData.permit_number || "",
            permit_issue_date: studentData.permit_issue_date || "",
            permit_expiration_date: studentData.permit_expiration_date || "",
            city: studentData.city || "",
            zip_code: studentData.zip_code || "",
            guardian_name: studentData.guardian_name || "",
            certificate_number: studentData.certificate_number || "",
            status: studentData.status || "Active",
          });
          
          // Handle packages from Django API structure
          if (studentData.packages && studentData.packages.length > 0) {
            setSelectedPackages(studentData.packages.map((pkg) => pkg.package_type));
            setInitialPackages(studentData.packages.map((pkg) => pkg.package_type));
          }
          
          // Handle payment methods
          if (studentData.payment_methods && studentData.payment_methods.length > 0) {
            setSelectedPaymentMethods(studentData.payment_methods);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        console.error("Error details:", error.response?.data || error.message);
        toast({
          title: "Error",
          description: error.response?.data?.detail || error.message || "Failed to fetch data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchData();
  }, [id, reset, isEdit, toast, setValue]);

  const handlePaymentMethodsChange = (value) => {
    setSelectedPaymentMethods(value);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare packages data for Django API
      const packagesData = selectedPackages.map(pkgId => {
        const pkg = packages.find(p => p.id === pkgId);
        return {
          package_type: pkgId, // Use the ID which is the package_type value
          price: pkg?.price || "0.00"
        };
      });
      
      data.packages = packagesData;
      
      // Add payment methods with mapping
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
        data.payment_methods = mappedPaymentMethods;
      }
      
      // Add hasPaid to data if checkbox is shown (optional now)
      if (showPaymentCheckbox) {
        data.hasPaid = hasPaid;
      }
      
      // Remove empty fields
      Object.keys(data).forEach(key => {
        if (data[key] === "" || data[key] === null) {
          delete data[key];
        }
      });

      let response;
      if (isEdit) {
        response = await updateStudent(id, data);
      } else {
        response = await createStudent(data);
      }

      toast({
        title: "Success",
        description: `Student ${isEdit ? "updated" : "created"} successfully.`,
        status: "success",
      });

      navigate("/instructor/students");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast({
        title: "Error",
        description: `Failed to ${
          isEdit ? "update" : "create"
        } student. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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
                    {[...Array(8)].map((_, index) => (
                      <div key={index} className="col-span-2">
                        <Skeleton className="h-5 w-1/4" />
                        <Skeleton className="h-10 w-full mt-2" />
                      </div>
                    ))}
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
                    <CardTitle>
                      {isEdit ? "Edit Student" : "Create Student"}
                    </CardTitle>
                    <CardDescription>
                      {isEdit
                        ? "Update the student details below."
                        : "Fill in the form below to create a new student."}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="grid grid-cols-4 gap-4"
                >
                  {/* First Name */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      {...register("first_name")}
                      placeholder="First Name"
                      id="first_name"
                      required
                    />
                  </div>

                  {/* Middle Name */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="first_name">Middlename (optional)</Label>
                    <Input
                      {...register("middle_name")}
                      placeholder="Middlename"
                      id="middle_name"
                    />
                  </div>
                  {/* Last Name */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      {...register("last_name")}
                      placeholder="Last Name"
                      id="last_name"
                      required
                    />
                  </div>
                  {/* Learner Permit Number */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="permit_number">
                      Learner's Permit Number *
                    </Label>
                    <Input
                      {...register("permit_number")}
                      placeholder="Learner's Permit Number"
                      id="permit_number"
                    />
                  </div>

                  {/* Issue Date */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="permit_issue_date">Permit Issue Date</Label>
                    <Input
                      {...register("permit_issue_date")}
                      type="date"
                      placeholder="Issue Date"
                      id="permit_issue_date"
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
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      {...register("date_of_birth")}
                      type="date"
                      placeholder="Date of Birth"
                      id="date_of_birth"
                    />
                  </div>

                  {/* Phone */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      {...register("phone")}
                      placeholder="Phone"
                      id="phone"
                    />
                  </div>

                  {/* Email */}
                  <div className="col-span-4 md:col-span-2">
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

                  {/* City */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="city">Zip Code</Label>
                    <Input
                      {...register("zip_code")}
                      placeholder="Zip Code"
                      id="zip_code"
                    />
                  </div>

                  {/* Guardian Name */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="guardian_name">Guardian Name</Label>
                    <Input
                      {...register("guardian_name")}
                      placeholder="Guardian Name"
                      id="guardian_name"
                    />
                  </div>

                  {/* Certificate Number */}
                  <div className="col-span-4 md:col-span-2">
                    <Label htmlFor="certificate_number">
                      DTS B (Certificate Number)
                    </Label>
                    <Input
                      {...register("certificate_number")}
                      placeholder="Certificate Number"
                      id="certificate_number"
                    />
                  </div>

                  {/* Packages */}
                  <div className="col-span-4 md:col-span-2">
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

                  {/* Payment Method */}
                  <div className="col-span-4 md:col-span-2">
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
                  
                  {/* Payment Checkbox - Full width on all screens */}
                  {showPaymentCheckbox && (
                    <div className="col-span-4 flex flex-col gap-2">
                      <div className="flex items-start gap-2">
                        <Checkbox
                          id="hasPaid"
                          checked={hasPaid}
                          onCheckedChange={(checked) => {
                            setHasPaid(checked);
                            setValue("hasPaid", checked);
                          }}
                          className="mt-1"
                        />
                        <Label htmlFor="hasPaid" className="font-medium cursor-pointer">
                          Payment received through Zelle, Venmo, or Square
                          (Note: This action will not generate a new Revenue
                          entry).
                        </Label>
                      </div>
                      {errors.hasPaid && (
                        <p className="text-sm text-red-500">
                          {errors.hasPaid.message}
                        </p>
                      )}
                    </div>
                  )}

                  {errors.exampleRequired && (
                    <span>This field is required</span>
                  )}
                  {/* Submit Button */}
                  <div className="col-span-4 mt-4 flex justify-end">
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
    </div>
  );
};

export default UpdateStudent;
