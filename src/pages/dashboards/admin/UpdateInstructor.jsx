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
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  createInstructor,
  fetchInstructor,
  fetchInstructorForEdit,
  updateInstructor,
} from "@/services/admin/instructorService";
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect
import EditFormLoading from "@/components/custom/loading/EditFormLoading";

const UpdateInstructor = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); // State for initial data loading
  const isEdit = Boolean(id);
  const [paymentType, setPaymentType] = useState(""); // State for payment method (SquareUp, Venmo, etc.)
  const [paymentStructure, setPaymentStructure] = useState(""); // State for payment structure (Hourly vs Percentage)
  const [hourlyRate, setHourlyRate] = useState(0); // State for hourly rate
  const [paymentPercentage, setPaymentPercentage] = useState(0); // State for payment percentage

  const formSchema = z
    .object({
      name: z
        .string()
        .min(2, { message: "Name must be at least 2 characters." }),
      email: z.string().email({ message: "Invalid email address." }),
      phone_number: z.string().optional(),
      password: z.string().optional(),
      password_confirmation: z.string().optional(),
      plate_number: z.string().optional(),
      license_number: z.string().optional(),
      city: z.array(z.string()).optional(), // Changed from z.number() to z.string()
      student_type: z.array(z.enum(["BEHIND_THE_WHEEL", "ONE_ON_ONE", "REFRESHER", "RE_EXAM"])).optional(), // Updated enum values
      payment_type: z.string().optional(), // Payment method (SquareUp, Venmo, etc.)
      payment_structure: z.string().optional(), // Payment structure (Hourly vs Percentage)
      hourly_rate: z.number().optional(),
      payment_percentage: z.number().optional(),
    })
    .refine((data) => data.password === data.password_confirmation, {
      message: "Passwords must match",
      path: ["password_confirmation"],
    })
    .refine((data) => !data.password || data.password.length >= 6, {
      message: "Password must be at least 6 characters.",
      path: ["password"],
    })
    .refine(
      (data) =>
        !data.password_confirmation || data.password_confirmation.length >= 6,
      {
        message: "Password confirmation must be at least 6 characters.",
        path: ["password_confirmation"],
      }
    );

  console.log("Form data for instructor");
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
      name: "",
      email: "",
      phone_number: "",
      password: "",
      password_confirmation: "",
      plate_number: "",
      license_number: "",
      city: [],
      student_type: [],
      payment_type: "", // Payment method
      payment_structure: "", // Payment structure
      hourly_rate: 0.0,
      payment_percentage: 0.0,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isEdit) {
          const result = await fetchInstructorForEdit(id);
          console.log("fetched instructor for edit - full result:", result);
          
          if (result) {
            // Handle different possible response structures
            const instructorData = result.instructorProfile || result;
            
            console.log("instructorData:", instructorData);
            
            // Get name - check multiple possible locations
            let name = "";
            if (instructorData.name) {
              name = instructorData.name;
            } else if (instructorData.user) {
              if (instructorData.user.first_name || instructorData.user.last_name) {
                name = `${instructorData.user.first_name || ""} ${instructorData.user.last_name || ""}`.trim();
              }
            } else if (instructorData.first_name || instructorData.last_name) {
              name = `${instructorData.first_name || ""} ${instructorData.last_name || ""}`.trim();
            }
            
            // Get email
            const email = instructorData.email || instructorData.user?.email || "";
            
            // Get phone_number
            const phone_number = instructorData.phone || instructorData.phone_number || instructorData.user?.phone || "";
            
            // Get plate_number
            const plate_number = instructorData.plate_number || "";
            
            // Get license_number
            const license_number = instructorData.license_number || "";
            
            // Get city - handle array of strings
            const city = Array.isArray(instructorData.city) ? instructorData.city : [];
            
            // Get student_type - handle array of strings
            const student_type = Array.isArray(instructorData.student_type) ? instructorData.student_type : [];
            
            // Get payment_type (payment method)
            const payment_type = instructorData.payment_type || "";
            
            // Determine payment structure based on existing data
            let payment_structure = "";
            if (instructorData.hourly_rate && parseFloat(instructorData.hourly_rate) > 0) {
              payment_structure = "Hourly";
            } else if (instructorData.payment_percentage && parseFloat(instructorData.payment_percentage) > 0) {
              payment_structure = "Percentage";
            }
            
            // Get hourly_rate (parse string to number)
            let hourly_rate = 0.0;
            if (instructorData.hourly_rate) {
              hourly_rate = typeof instructorData.hourly_rate === 'string' 
                ? parseFloat(instructorData.hourly_rate) 
                : parseFloat(instructorData.hourly_rate);
            }
            
            // Get payment_percentage (parse string to number)
            let payment_percentage = 0.0;
            if (instructorData.payment_percentage) {
              payment_percentage = typeof instructorData.payment_percentage === 'string'
                ? parseFloat(instructorData.payment_percentage)
                : parseFloat(instructorData.payment_percentage);
            }

            const formData = {
              name: name || "",
              email: email || "",
              phone_number: phone_number || "",
              plate_number: plate_number || "",
              city: city || [],
              license_number: license_number || "",
              student_type: student_type || [],
              payment_type: payment_type || "",
              payment_structure: payment_structure || "",
              hourly_rate: hourly_rate || 0.0,
              payment_percentage: payment_percentage || 0.0,
            };
            
            console.log("Form data to reset:", formData);
            console.log("City value:", city);
            console.log("Student type value:", student_type);
            console.log("Payment type value:", payment_type);
            
            // Reset form with the data - use setTimeout to ensure form is ready
            setTimeout(() => {
              reset(formData, { keepDefaultValues: false });
              
              // Also set values individually to ensure they're applied
              setValue("name", name || "", { shouldValidate: false });
              setValue("email", email || "", { shouldValidate: false });
              setValue("phone_number", phone_number || "", { shouldValidate: false });
              setValue("plate_number", plate_number || "", { shouldValidate: false });
              setValue("city", city || [], { shouldValidate: false });
              setValue("license_number", license_number || "", { shouldValidate: false });
              setValue("student_type", student_type || [], { shouldValidate: false });
              setValue("payment_type", payment_type || "", { shouldValidate: false });
              setValue("payment_structure", payment_structure || "", { shouldValidate: false });
              setValue("hourly_rate", hourly_rate || 0.0, { shouldValidate: false });
              setValue("payment_percentage", payment_percentage || 0.0, { shouldValidate: false });
            }, 100);

            // Set payment type and structure states
            if (payment_type) {
              setPaymentType(payment_type);
            }
            
            if (payment_structure) {
              setPaymentStructure(payment_structure);
            }

            if (payment_structure === "Hourly" && hourly_rate) {
              setHourlyRate(hourly_rate);
            } else if (payment_structure === "Percentage" && payment_percentage) {
              setPaymentPercentage(payment_percentage);
            }
          }
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchData();
  }, [id, reset, isEdit]);

  const onSubmit = async (data) => {
    console.log("Original form data:", data);
    setLoading(true);
    try {
      // Map form fields to API expected format
      const apiData = {
        ...data,
        full_name: data.name, // Map name to full_name for API
        phone: data.phone_number, // Map phone_number to phone for API
      };
      
      // Remove the original fields to avoid conflicts
      delete apiData.name;
      delete apiData.phone_number;
      
      console.log("API data to send:", apiData);
      
      if (isEdit) {
        await updateInstructor(id, apiData);
        toast({
          title: "Success",
          description: "Instructor updated successfully.",
        });
      } else {
        await createInstructor(apiData);
        toast({
          title: "Success",
          description: "Instructor created successfully.",
        });
      }
      navigate("/admin/instructors"); // Redirect on success
    } catch (error) {
      console.error("Failed to create/update instructor", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false); // Set loading to false when submission ends
    }
  };

  // Handler for payment method change (SquareUp, Venmo, etc.)
  const handlePaymentTypeChange = (e) => {
    const value = e.target.value;
    setPaymentType(value);
    setValue("payment_type", value);
  };

  // Handler for payment structure change (Hourly vs Percentage)
  const handlePaymentStructureChange = (e) => {
    const value = e.target.value;
    setPaymentStructure(value);
    setValue("payment_structure", value);

    if (value === "Hourly") {
      setPaymentPercentage(0);
      setValue("payment_percentage", 0);
    } else if (value === "Percentage") {
      setHourlyRate(0);
      setValue("hourly_rate", 0);
    } else {
      // Clear both if no structure selected
      setHourlyRate(0);
      setPaymentPercentage(0);
      setValue("hourly_rate", 0);
      setValue("payment_percentage", 0);
    }
  };

  const handleHourlyRateChange = (e) => {
    const value = parseFloat(e.target.value) || 0;
    setHourlyRate(value);
    setValue("hourly_rate", value);
  };

  // Handler for payment percentage change
  const handlePaymentPercentageChange = (e) => {
    const value = parseFloat(e.target.value) || 0;
    setPaymentPercentage(value);
    setValue("payment_percentage", value);
  };

  const errorMessages = Object.entries(errors).map(([field, error]) => (
    <div key={field} style={{ marginBottom: "10px", color: "red" }}>
      <span>
        {field.charAt(0).toUpperCase() + field.slice(1)}:{" "}
        {error.message || "Invalid input"}
      </span>
    </div>
  ));

  // Show loading skeleton while fetching initial data
  if (initialLoading && isEdit) {
    return <EditFormLoading />;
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
                        {isEdit ? "Edit Instructor" : "Create Instructor"}
                      </CardTitle>
                    </div>
                    <CardDescription>
                      {isEdit
                        ? "Update the instructor details below."
                        : "Fill in the form below to create a new instructor."}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  {errorMessages.length > 0 && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{errorMessages}</AlertDescription>
                    </Alert>
                  )}
                </div>
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="grid grid-cols-1 md:grid-cols-4 gap-4"
                >
                  {/* Name */}
                  <div className="md:col-span-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      {...register("name")}
                      placeholder="Name"
                      id="name"
                      required
                    />
                  </div>
                  {/* Email */}
                  <div className="md:col-span-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      {...register("email")}
                      placeholder="Email"
                      required
                      type="email"
                      id="email"
                    />
                  </div>
                  {/* Password */}
                  <div className="md:col-span-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      {...register("password")}
                      placeholder="Password"
                      required={!isEdit}
                      type="password"
                      id="password"
                      autoComplete="new-password"
                      autoFill="off"
                    />
                  </div>
                  {/* Password Confirmation */}
                  <div className="md:col-span-2">
                    <Label htmlFor="password_confirmation">
                      Confirm Password *
                    </Label>
                    <Input
                      {...register("password_confirmation")}
                      placeholder="Confirm Password"
                      required={!isEdit}
                      type="password"
                      id="password_confirmation"
                      autoComplete="new-password"
                      autoFill="off"
                    />
                  </div>
                  {/* Phone Number */}
                  <div className="md:col-span-2">
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      {...register("phone_number")}
                      placeholder="Phone Number"
                      id="phone_number"
                    />
                  </div>
                  {/* Plate Number */}
                  <div className="md:col-span-2">
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      {...register("plate_number")}
                      placeholder="Plate Number"
                      id="plate_number"
                    />
                  </div>
                  {/* License Number */}
                  <div className="md:col-span-2">
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      {...register("license_number")}
                      placeholder="License Number"
                      id="license_number"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="city">City</Label>
                    <MultiSelect
                      options={[
                        { value: "alexandria-va", label: "Alexandria, VA" },
                        { value: "arlington-va", label: "Arlington, VA" },
                        { value: "fredericksburg-va", label: "Fredericksburg, VA" },
                        { value: "fairfax-va", label: "Fairfax, VA" },
                        { value: "vienna-va", label: "Vienna, VA" },
                        { value: "mclean-va", label: "McLean, VA" },
                        { value: "tysons-va", label: "Tysons, VA" },
                        { value: "falls-church-va", label: "Falls Church, VA" },
                      ]}
                      onValueChange={(value) => setValue("city", value)}
                      defaultValue={
                        Array.isArray(watch("city")) ? watch("city") : []
                      }
                      placeholder="Select City"
                      id="city"
                    />
                  </div>
                  {/* Student Type */}
                  <div className="md:col-span-2">
                    <Label htmlFor="student_type">Student Type</Label>
                    <MultiSelect
                      options={[
                        { value: "BEHIND_THE_WHEEL", label: "Behind The Wheel" },
                        { value: "ONE_ON_ONE", label: "One-on-One" },
                        { value: "REFRESHER", label: "Refresher" },
                        { value: "RE_EXAM", label: "Re-Exam" },
                      ]}
                      onValueChange={(value) => setValue("student_type", value)}
                      defaultValue={
                        Array.isArray(watch("student_type"))
                          ? watch("student_type")
                          : []
                      }
                      placeholder="Select Student Type"
                      id="student_type"
                    />
                  </div>
                  {/* Payment Method */}
                  <div className="md:col-span-2">
                    <Label htmlFor="payment_type">Payment Method</Label>
                    <select
                      value={paymentType}
                      onChange={handlePaymentTypeChange}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select Payment Method</option>
                      <option value="SquareUp">SquareUp</option>
                      <option value="Venmo">Venmo</option>
                      <option value="Cash">Cash</option>
                      <option value="Check">Check</option>
                    </select>
                  </div>

                  {/* Payment Structure */}
                  <div className="md:col-span-2">
                    <Label htmlFor="payment_structure">Payment Structure</Label>
                    <select
                      value={paymentStructure}
                      onChange={handlePaymentStructureChange}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select Payment Structure</option>
                      <option value="Hourly">Hourly Rate</option>
                      <option value="Percentage">Percentage</option>
                    </select>
                  </div>

                  {/* Hourly Rate - Only shown when Payment Structure is Hourly */}
                  {paymentStructure === "Hourly" && (
                    <div className="md:col-span-2">
                      <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                      <Input
                        type="number"
                        value={hourlyRate}
                        onChange={handleHourlyRateChange}
                        step="0.01"
                        min="0"
                        placeholder="Enter hourly rate"
                        id="hourly_rate"
                      />
                    </div>
                  )}

                  {/* Payment Percentage - Only shown when Payment Structure is Percentage */}
                  {paymentStructure === "Percentage" && (
                    <div className="md:col-span-2">
                      <Label htmlFor="payment_percentage">
                        Payment Percentage (%)
                      </Label>
                      <Input
                        type="number"
                        value={paymentPercentage}
                        onChange={handlePaymentPercentageChange}
                        step="0.01"
                        min="0"
                        max="100"
                        placeholder="Enter payment percentage (0-100)"
                        id="payment_percentage"
                      />
                    </div>
                  )}
                  {errors.exampleRequired && (
                    <span>This field is required</span>
                  )}
                  {/* Submit Button */}
                  <div className="col-span-1 md:col-span-4 mt-4 flex justify-end">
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

export default UpdateInstructor;
