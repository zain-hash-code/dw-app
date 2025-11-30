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
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect
// TODO: API endpoint not available yet - commenting out until backend is ready
// import { fetchCities } from "@/services/admin/cityService"; // Import fetchCities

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
    city: z.array(z.number()).optional(),
    student_type: z.array(z.enum(["0", "1"])), // Validate as array of integers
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
      city: [],
      student_type: [], // Default to empty array
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // TODO: API endpoint not available yet - commenting out until backend is ready
        // const citiesData = await fetchCities();
        // setCities(
        //   citiesData.map((city) => ({ value: city.id, label: city.name }))
        // ); // Map cities to MultiSelect format
        setCities([]); // Set empty array for now
        if (isEdit) {
          const result = await fetchContractor(id);
          console.log("res", result);
          if (result) {
            reset({
              name: result.contractor.name,
              email: result.contractor.email,
              phone_number:
                result.contractor.instructor_profile.phone_number || "",
              plate_number:
                result.contractor.instructor_profile.plate_number || "",
              license_number:
                result.contractor.instructor_profile.license_number || "",
              city: Array.isArray(result?.contractor?.instructor_profile?.city)
                ? result.contractor.instructor_profile.city.map((city) => city)
                : [],
              student_type: Array.isArray(
                result.contractor.instructor_profile.student_type
              )
                ? result.contractor.instructor_profile.student_type
                : [], // Ensure student_type is an array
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
        await updateContractor(id, data);
        toast({
          title: "Success",
          description: "Contractor updated successfully.",
        });
      } else {
        await createContractor(data);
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
                  className="grid grid-cols-4 gap-4"
                >
                  {/* Name */}
                  <div className="col-span-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      {...register("name")}
                      placeholder="Name"
                      id="name"
                      required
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

                  {/* Phone Number */}
                  <div className="col-span-2">
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      {...register("phone_number")}
                      placeholder="Phone Number"
                      id="phone_number"
                    />
                  </div>
                  {/* Plate Number */}
                  <div className="col-span-2">
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      {...register("plate_number")}
                      placeholder="Plate Number"
                      id="plate_number"
                    />
                  </div>
                  {/* License Number */}
                  <div className="col-span-2">
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      {...register("license_number")}
                      placeholder="License Number"
                      id="license_number"
                    />
                  </div>
                  {/* City */}
                  <div className="col-span-2">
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
                  <div className="col-span-2">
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

export default UpdateContractor;
