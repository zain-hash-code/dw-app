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
import { AlertCircle } from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  createStudent,
  createStudentForInstructor,
  fetchStudent,
  updateStudent,
} from "@/services/admin/studentService";
import { fetchInstructors } from "@/services/admin/instructorService";
import Spinner from "@/components/ui/spinner";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { MultiSelect } from "@/components/ui/multi-select";
import { MultiPackages } from "@/components/ui/multi-packages";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

import { fetchPackages } from "@/services/admin/packageService";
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
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [hasPaid, setHasPaid] = useState(false);
  const [showPaymentCheckbox, setShowPaymentCheckbox] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([]);
  const [studentData, setStudentData] = useState(null); // Add state to store student data

  // Get instructor_id from URL parameters (for create mode from ViewInstructor page)
  const instructorIdFromUrl = searchParams.get("instructor_id");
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
    const getInstructors = async () => {
      try {
        const result = await getInstructorsAndContractors();
        console.log("👥 Instructors fetched:", result);

        const instructorsData = result.map((item) => ({
          id: item.id,
          user_id: item.user_id,
          name: item.user
            ? `${item.user.first_name || ""} ${item.user.last_name || ""}`.trim()
            : "Unknown Instructor",
          email: item.user?.email || "N/A",
          phone_number: item.phone_number || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
        }));
        setInstructors(instructorsData);

        // Auto-select instructor if provided in URL parameters (for create mode from ViewInstructor)
        if (instructorIdFromUrl && !isEdit) {
          console.log(
            "🎯 Auto-selecting instructor from URL:",
            instructorIdFromUrl,
          );
          const matchingInstructor = instructorsData.find(
            (inst) => inst.id === instructorIdFromUrl,
          );
          if (matchingInstructor) {
            setSelectedInstructor(matchingInstructor.id); // Use instructor.id directly
            setValue("instructor_id", matchingInstructor.id);
            console.log(
              "✅ Auto-selected instructor:",
              matchingInstructor.name,
            );
            toast({
              title: "Instructor Pre-selected",
              description: `${matchingInstructor.name} has been automatically selected.`,
            });
          } else {
            console.warn(
              "⚠️ Instructor not found for ID:",
              instructorIdFromUrl,
            );
          }
        }

        return instructorsData; // Return the instructors data for use in fetchData
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
        return [];
      }
    };

    const fetchData = async (instructorsData) => {
      try {
        // Fetch packages from API instead of using hardcoded data
        const packagesResult = await fetchPackages();
        console.log("📦 Packages fetched from API:", packagesResult);

        // Transform API response to match expected format
        const transformedPackages = packagesResult.map((pkg) => ({
          id: pkg.type, // Use type as id for compatibility with existing code
          name: pkg.type_display, // Use type_display as the display name
          price: pkg.price,
          api_id: pkg.id, // Store the actual API ID for reference
        }));

        setPackages(transformedPackages);

        if (isEdit) {
          const result = await fetchStudent(id);
          console.log("📥 Student data received:", result);
          if (result) {
            setStudentData(result); // Store student data in state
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
              const selectedPkgTypes = result.packages.map(
                (pkg) => pkg.package_type,
              );
              setSelectedPackages(selectedPkgTypes);
              setInitialPackages(selectedPkgTypes);
              console.log("📦 Selected package types:", selectedPkgTypes);
            }

            // Handle payment methods - use payment_methods array from API
            if (
              result.payment_methods &&
              Array.isArray(result.payment_methods)
            ) {
              setSelectedPaymentMethods(result.payment_methods);
              console.log(
                "💳 Selected payment methods:",
                result.payment_methods,
              );
            }

            // Handle instructor - use instructor object from API response
            if (result.instructor) {
              console.log("👨‍🏫 Instructor from API:", result.instructor);
              // Find the instructor in our instructors list by matching the instructor ID
              const matchingInstructor = instructorsData.find(
                (inst) => inst.id === result.instructor.id,
              );
              if (matchingInstructor) {
                setSelectedInstructor(matchingInstructor.id); // Use instructor.id directly
                setValue("instructor_id", matchingInstructor.id);
                console.log("✅ Matched instructor:", matchingInstructor.name);
              } else {
                console.warn("⚠️ Could not find matching instructor in list");
                // If we can't find the instructor in our list, we can still show the name
                // but we need to add it to our instructors list temporarily
                const tempInstructor = {
                  id: result.instructor.id,
                  user_id: result.instructor.id, // Use instructor ID as user_id for now
                  name:
                    `${result.instructor.first_name || ""} ${result.instructor.last_name || ""}`.trim() ||
                    result.instructor.name,
                  email: result.instructor.email,
                  phone_number: result.instructor.phone || "N/A",
                  plate_number: "N/A",
                  license_number: "N/A",
                };
                setInstructors((prev) => [...prev, tempInstructor]);
                setSelectedInstructor(result.instructor.id);
                setValue("instructor_id", result.instructor.id);
              }
            } else if (result.instructor_id) {
              // Fallback to instructor_id if instructor object is not available
              setSelectedInstructor(result.instructor_id);
            }
          }
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        setIsLoadingData(false);
      }
    };

    // First get instructors, then fetch student data
    const initializeData = async () => {
      const instructorsData = await getInstructors();
      await fetchData(instructorsData);
    };

    initializeData();
  }, [id, reset, isEdit, instructorIdFromUrl]);

  const handlePaymentMethodsChange = (value) => {
    console.log();
    setSelectedPaymentMethods(value);
  };

  const onSubmit = async (data) => {
    setLoading(true);

    // Prepare packages data for Django API
    const packagesData = selectedPackages.map((pkgId) => {
      const pkg = packages.find((p) => p.id === pkgId);
      return {
        package_type: pkgId, // Use the ID which is the package_type value
        price: pkg?.price || "0.00",
      };
    });

    // Map form fields to API expected format
    const apiData = {
      first_name: data.first_name,
      last_name: data.last_name,
      middle_name: data.middle_name || null,
      email: data.email || null,
      phone: data.phone || null,
      date_of_birth: data.date_of_birth || null,
      permit_number: data.learner_permit_number || null, // Map learner_permit_number to permit_number
      permit_issue_date: data.issue_date || null, // Map issue_date to permit_issue_date
      permit_expiration_date: data.permit_expiration_date || null,
      city: data.city || null,
      zip_code: data.zip_code || null,
      guardian_name: data.guardian_name || null,
      certificate_number: data.certificate_number || null,
      packages: packagesData,
    };

    // Add instructor_id from selected instructor or URL parameters
    if (selectedInstructor) {
      apiData.instructor_id = selectedInstructor;
    } else if (instructorIdFromUrl) {
      // If selectedInstructor is not set but we have instructor from URL, use that
      apiData.instructor_id = instructorIdFromUrl;
    }

    console.log(
      "📤 Submitting student data with instructor:",
      apiData.instructor_id,
    );

    // Add payment methods with mapping (same as instructor module)
    if (selectedPaymentMethods && selectedPaymentMethods.length > 0) {
      // Map UI payment methods to backend expected values
      const mappedPaymentMethods = selectedPaymentMethods.map((method) => {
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
      apiData.payment_methods = mappedPaymentMethods; // Use payment_methods (plural) not payment_method
    }
    try {
      let response;
      if (isEdit) {
        response = await updateStudent(id, apiData);
        toast({
          title: "Success",
          description: "Student updated successfully.",
        });
      } else {
        // Use correct API endpoint based on whether instructor_id is provided
        if (apiData.instructor_id) {
          // Remove instructor_id from apiData since it goes in the URL path
          const { instructor_id, ...studentDataWithoutInstructorId } = apiData;
          response = await createStudentForInstructor(
            instructor_id,
            studentDataWithoutInstructorId,
          );
        } else {
          response = await createStudent(apiData);
        }
        toast({
          title: "Success",
          description: "Student created successfully.",
        });
      }

      // Navigation logic after successful operation
      if (isEdit) {
        // For edit mode, stay on the same page - no navigation
        console.log("✅ Student updated successfully, staying on current page");
      } else {
        // For create mode, navigate back to instructor view if coming from instructor page
        if (instructorIdFromUrl) {
          navigate(`/admin/instructors/view/${instructorIdFromUrl}`);
        } else {
          navigate("/admin/students");
        }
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

                  {/* Show instructor name in edit mode or when auto-selected */}
                  {(isEdit && studentData?.instructor) ||
                  (instructorIdFromUrl && !isEdit) ? (
                    <div className="col-span-2">
                      <Label htmlFor="instructor_display">
                        Assigned Instructor
                      </Label>
                      <Input
                        id="instructor_display"
                        value={
                          isEdit && studentData?.instructor
                            ? studentData.instructor.name
                            : instructors.find(
                                (inst) => inst.id === instructorIdFromUrl,
                              )?.name || "Loading..."
                        }
                        disabled
                        className="bg-gray-50 dark:bg-gray-800"
                      />
                    </div>
                  ) : null}

                  {/* Hidden instructor field - automatically set from URL params */}
                  <input
                    type="hidden"
                    {...register("instructor_id")}
                    value={selectedInstructor}
                  />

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
                              JSON.stringify(value),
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
                        Payment received through Zelle, Venmo, or Square (Note:
                        This action will not generate a new Revenue entry).
                      </Label>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="col-span-4 mt-4 flex justify-end gap-2">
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
