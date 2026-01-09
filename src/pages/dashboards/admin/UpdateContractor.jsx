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
  createContractor,
  fetchContractor,
  updateContractor,
} from "@/services/admin/contractorService";
import { fetchCities } from "@/services/admin/cityService";
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect

const UpdateContractor = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(id);
  const [cities, setCities] = useState([]);

  const formSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().email({ message: "Invalid email address." }),
    phone_number: z.string().optional(),
    plate_number: z.string().optional(),
    license_number: z.string().optional(),
    hourly_rate: z.string().optional(),
    payment_percentage: z.string().optional(),
    student_type: z.array(z.enum(["0", "1", "2", "3"])), // Validate as array of integers
    city: z.array(z.string()).optional(), // Array of city names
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
      name: "",
      email: "",
      phone_number: "",
      plate_number: "",
      license_number: "",
      hourly_rate: "",
      payment_percentage: "80",
      student_type: [], // Default to empty array
      city: [], // Default to empty array
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch cities
        const citiesData = await fetchCities({ is_active: true });
        const cityOptions = (citiesData.results || citiesData).map(city => ({
          value: city.name,
          label: city.name,
        }));
        setCities(cityOptions);
        
        if (isEdit) {
          const result = await fetchContractor(id);
          console.log("res", result);
          if (result) {
            // Map the API response structure to form fields
            reset({
              name: `${result.user?.first_name || ''} ${result.user?.last_name || ''}`.trim(),
              email: result.user?.email || "",
              phone_number: result.user?.phone || result.phone || "",
              plate_number: result.plate_number || "", // From contractor API response
              license_number: result.license_number || "", // From contractor API response
              hourly_rate: result.hourly_rate || "", // From contractor API response
              payment_percentage: result.payment_percentage || "", // From contractor API response
              student_type: Array.isArray(result.student_type)
                ? result.student_type.map(type => {
                    // Map student type strings to form values
                    if (type === "BEHIND_THE_WHEEL") return "0";
                    if (type === "ONE_ON_ONE") return "1";
                    if (type === "ONLINE_COURSES") return "2";
                    if (type === "RE_EXAM") return "3";
                    return type;
                  })
                : [],
              city: Array.isArray(result.city) ? result.city : [],
            });
          }
        }
      } catch (err) {
        console.error(err.message);
      }
    };

    fetchData();
  }, [id, reset, isEdit]);

  const onSubmit = async (data) => {
    setLoading(true);
    console.log("data", data);
    try {
      if (isEdit) {
        // For updates, send all form fields
        const contractorData = {
          full_name: data.name, // API expects full_name
          phone: data.phone_number, // API expects phone
          plate_number: data.plate_number || null, // API accepts plate_number
          license_number: data.license_number || null, // API accepts license_number
          hourly_rate: data.hourly_rate || "0.00", // API accepts hourly_rate
          payment_percentage: data.payment_percentage || "0.00", // API accepts payment_percentage
          student_type: data.student_type.map(type => {
            if (type === "0") return "BEHIND_THE_WHEEL";
            if (type === "1") return "ONE_ON_ONE";
            if (type === "2") return "ONLINE_COURSES";
            if (type === "3") return "RE_EXAM";
            return type;
          }),
          city: data.city || [],
        };
        
        await updateContractor(id, contractorData);
        toast({
          title: "Success",
          description: "Contractor updated successfully.",
        });
      } else {
        // For creation, map fields for API compatibility
        const contractorData = {
          full_name: data.name, // API expects full_name
          email: data.email, // API expects email
          phone: data.phone_number, // API expects phone
          plate_number: data.plate_number || null, // API accepts plate_number
          license_number: data.license_number || null, // API accepts license_number
          hourly_rate: data.hourly_rate || "0.00", // API accepts hourly_rate
          payment_percentage: data.payment_percentage || "0.00", // API accepts payment_percentage
          // Map student_type values to API format
          student_type: data.student_type.map(type => {
            if (type === "0") return "BEHIND_THE_WHEEL";
            if (type === "1") return "ONE_ON_ONE";
            if (type === "2") return "ONLINE_COURSES";
            if (type === "3") return "RE_EXAM";
            return type;
          }),
          city: data.city || [],
        };
        
        await createContractor(contractorData);
        toast({
          title: "Success",
          description: "Contractor created successfully.",
        });
      }
      navigate("/admin/contractors"); // Redirect on success
    } catch (error) {
      console.error("Failed to create/update contractor", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "An error occurred.",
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
                        {isEdit ? "Edit Contractor" : "Create Contractor"}
                      </CardTitle>
                    </div>
                    <CardDescription>
                      {isEdit
                        ? "Update the contractor details below."
                        : "Fill in the form below to create a new contractor."}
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
                  className="grid grid-cols-1 md:grid-cols-6 gap-4"
                >
                  {/* Name */}
                  <div className="md:col-span-3">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      {...register("name")}
                      placeholder="Name"
                      id="name"
                      required
                    />
                  </div>
                  {/* Email */}
                  <div className="md:col-span-3">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      {...register("email")}
                      placeholder="Email"
                      required
                      type="email"
                      id="email"
                    />
                  </div>

                  {/* Phone Number */}
                  <div className="md:col-span-3">
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      {...register("phone_number")}
                      placeholder="Phone Number"
                      id="phone_number"
                    />
                  </div>
                  {/* Plate Number */}
                  <div className="md:col-span-3">
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      {...register("plate_number")}
                      placeholder="Plate Number"
                      id="plate_number"
                    />
                  </div>
                  {/* License Number */}
                  <div className="md:col-span-3">
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      {...register("license_number")}
                      placeholder="License Number"
                      id="license_number"
                    />
                  </div>
                  {/* Hourly Rate */}
                  <div className="md:col-span-3">
                    <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                    <Input
                      {...register("hourly_rate")}
                      placeholder="0.00"
                      type="number"
                      step="0.01"
                      min="0"
                      id="hourly_rate"
                    />
                  </div>
                  {/* Payment Percentage */}
                  <div className="md:col-span-3">
                    <Label htmlFor="payment_percentage">Payment Percentage (%)</Label>
                    <Input
                      {...register("payment_percentage")}
                      placeholder="0.00"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      id="payment_percentage"
                    />
                  </div>
                  {/* Student Type */}
                  <div className="md:col-span-3">
                    <Label htmlFor="student_type">Student Type</Label>
                    <MultiSelect
                      options={[
                        { value: "0", label: "Behind The Wheel" },
                        { value: "1", label: "One-on-One" },
                        { value: "2", label: "Online Courses" },
                        { value: "3", label: "Re-exam" },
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

                  {/* City */}
                  <div className="md:col-span-3">
                    <Label htmlFor="city">Cities</Label>
                    <MultiSelect
                      options={cities}
                      onValueChange={(value) => setValue("city", value)}
                      defaultValue={
                        Array.isArray(watch("city"))
                          ? watch("city")
                          : []
                      }
                      placeholder="Select Cities"
                      id="city"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="col-span-1 md:col-span-6 mt-4 flex justify-end">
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

export default UpdateContractor;
