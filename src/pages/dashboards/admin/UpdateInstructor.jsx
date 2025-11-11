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
import { fetchCities } from "@/services/admin/cityService"; // Import fetchCities
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import EditFormLoading from "@/components/custom/loading/EditFormLoading";

const UpdateInstructor = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); // State for initial data loading
  const [cities, setCities] = useState([]); // State to store cities
  const [availableCalendars, setAvailableCalendars] = useState([]); // State to store available calendars
  const isEdit = Boolean(id);
  const [paymentType, setPaymentType] = useState(""); // State for payment type
  const [hourlyRate, setHourlyRate] = useState(0); // State for hourly rate
  const [paymentPercentage, setPaymentPercentage] = useState(0); // State for payment percentage

  const formSchema = z
    .object({
      name: z
        .string()
        .min(2, { message: "Name must be at least 2 characters." }),
      email: z.string().email({ message: "Invalid email address." }),
      google_address: z
        .string()
        .email({ message: "Invalid Google email address." })
        .optional()
        .or(z.literal("")),
      phone_number: z.string().optional(),
      password: z.string().optional(),
      password_confirmation: z.string().optional(),
      plate_number: z.string().optional(),
      license_number: z.string().optional(),
      city: z.array(z.number()).optional(),
      student_type: z.array(z.enum(["0", "1"])),
      payment_type: z.string().optional(),
      hourly_rate: z.number().optional(),
      payment_percentage: z.number().optional(),
      calendar_id: z.string().optional(),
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

  console.log(cities);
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
      google_address: "",
      phone_number: "",
      password: "",
      password_confirmation: "",
      plate_number: "",
      license_number: "",
      city: [],
      student_type: [],
      payment_type: "",
      hourly_rate: 0.0,
      payment_percentage: 0.0,
      calendar_id: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const citiesData = await fetchCities();
        setCities(
          citiesData.map((city) => ({ value: city.id, label: city.name }))
        ); // Map cities to MultiSelect format

        if (isEdit) {
          const result = await fetchInstructorForEdit(id);
          console.log("fetched instructor for edit", result);
          if (result) {
            // Set available calendars if they exist in the response
            if (result.available_calendars) {
              setAvailableCalendars(result.available_calendars);
            }

            reset({
              name: result.instructorProfile.user.name,
              email: result.instructorProfile.user.email,
              google_address:
                result.instructorProfile.user.google_address || "",
              phone_number: result.instructorProfile.phone_number || "",
              plate_number: result.instructorProfile.plate_number || "",
              city: Array.isArray(result.instructorProfile.city)
                ? result.instructorProfile.city.map((city) => city)
                : [],
              license_number: result.instructorProfile.license_number || "",
              student_type: result.instructorProfile.student_type || [],
              payment_type: result.instructorProfile.payment_type || "",
              hourly_rate: result.instructorProfile.hourly_rate || 0.0,
              payment_percentage:
                result.instructorProfile.payment_percentage || 0.0,
              calendar_id: result.calendar_id || "",
            });

            // Set payment type state
            if (result.instructorProfile.payment_type) {
              setPaymentType(result.instructorProfile.payment_type);
            }

            if (
              result.instructorProfile.payment_type === "Hourly" &&
              result.instructorProfile.hourly_rate
            ) {
              setHourlyRate(result.instructorProfile.hourly_rate);
            } else if (
              result.instructorProfile.payment_type === "Percentage" &&
              result.instructorProfile.payment_percentage
            ) {
              setPaymentPercentage(result.instructorProfile.payment_percentage);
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
    console.log(data);
    setLoading(true);
    try {
      if (isEdit) {
        await updateInstructor(id, data);
        toast({
          title: "Success",
          description: "Instructor updated successfully.",
        });
      } else {
        await createInstructor(data);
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

  // Handler for payment type change
  const handlePaymentTypeChange = (e) => {
    const value = e.target.value;
    setPaymentType(value);
    setValue("payment_type", value);

    if (value === "Hourly") {
      setPaymentPercentage(0);
      setValue("payment_percentage", 0);
    } else if (value === "Percentage") {
      setHourlyRate(0);
      setValue("hourly_rate", 0);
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
                  {/* Google Address */}
                  <div className="md:col-span-2">
                    <Label htmlFor="google_address">Google Address</Label>
                    <Input
                      {...register("google_address")}
                      placeholder="Google Email Address"
                      type="email"
                      id="google_address"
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
                      options={cities}
                      onValueChange={(value) => setValue("city", value)}
                      defaultValue={
                        Array.isArray(watch("city")) ? watch("city") : []
                      } // Ensure defaultValue is an array
                      placeholder="Select City"
                      id="city"
                    />
                  </div>
                  {/* Student Type */}
                  <div className="md:col-span-2">
                    <Label htmlFor="student_type">Student Type</Label>
                    <MultiSelect
                      options={[
                        { value: "0", label: "Behind The Wheel" },
                        { value: "1", label: "One-on-One" },
                      ]}
                      onValueChange={(value) => setValue("student_type", value)}
                      defaultValue={
                        Array.isArray(watch("student_type"))
                          ? watch("student_type")
                          : []
                      } // Ensure defaultValue is an array
                      placeholder="Select Student Type"
                      id="student_type"
                    />
                  </div>
                  {/* Calendar */}
                  <div className="md:col-span-2">
                    <Label htmlFor="calendar_id">Calendar</Label>
                    <Select
                      value={watch("calendar_id") || "none"}
                      onValueChange={(value) =>
                        setValue("calendar_id", value === "none" ? "" : value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a calendar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Calendar</SelectItem>
                        {availableCalendars.map((calendar) => (
                          <SelectItem key={calendar.id} value={calendar.id}>
                            {calendar.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Payment Type */}
                  <div className="md:col-span-2">
                    <Label htmlFor="payment_type">Payment Type</Label>
                    <select
                      value={paymentType}
                      onChange={handlePaymentTypeChange}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select Payment Type</option>
                      <option value="Percentage">Percentage</option>
                      <option value="Hourly">Hourly</option>
                    </select>
                  </div>

                  {/* Hourly Rate - Only shown when Payment Type is Hourly */}
                  {paymentType === "Hourly" && (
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

                  {paymentType === "Percentage" && (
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
