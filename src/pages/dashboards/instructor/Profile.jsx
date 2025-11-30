import React, { useEffect, useState, useRef } from "react";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  fetchProfile,
  updateProfile,
} from "@/services/instructor/profileService";
// TODO: API endpoint not available yet - commenting out until backend is ready
// import { fetchCities } from "@/services/admin/cityService"; // Import fetchCities
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import SignatureComponent from "@/components/custom/instructor/SignatureComponent";
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cities, setCities] = useState([]); // State to store cities
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    google_address: "",
    plate_number: "",
    city: [],
    license_number: "",
    phone_number: "",
    signature_path: "",
    password: "",
    password_confirmation: "",
    student_type: [], // Default to empty array
  });

  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // TODO: API endpoint not available yet - commenting out until backend is ready
        const profileData = await fetchProfile();
        // const [profileData, citiesData] = await Promise.all([
        //   fetchProfile(),
        //   fetchCities(),
        // ]);
        setProfileData(profileData);
        setCities([]); // Set empty array for now
        // setCities(
        //   citiesData.map((city) => ({ value: city.id, label: city.name }))
        // ); // Map cities to MultiSelect format
        setFormData({
          name: profileData.name || "",
          email: profileData.email || "",
          google_address: profileData.google_address || "",
          plate_number: profileData.instructor_profile?.plate_number || "",
          city: Array.isArray(profileData.instructor_profile?.city)
            ? profileData.instructor_profile.city
            : [],
          license_number: profileData.instructor_profile?.license_number || "",
          phone_number: profileData.instructor_profile?.phone_number || "",
          signature_path: profileData.instructor_profile?.signature_path || "",
          password: "",
          password_confirmation: "",
          student_type: Array.isArray(
            profileData.instructor_profile?.student_type
          )
            ? profileData.instructor_profile.student_type
            : [], // Ensure student_type is an array
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleMultiSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedProfile = await updateProfile(formData);
      setProfileData(updatedProfile);
      toast({ title: "Profile updated successfully" });
    } catch (error) {
      setError(error.message);
      toast({ title: "Error updating profile", description: error.message });
    }
  };

  const handleSignatureSave = (signature) => {
    setFormData({ ...formData, signature_path: signature });
  };

  const handleSignatureClear = () => {
    setFormData({ ...formData, signature_path: "" });
  };

  if (isLoading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card className="flex-1 p-4">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div>
                      <Skeleton className="w-32 h-6" />
                      <Skeleton className="w-48 h-4 mt-2" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Array(9)
                        .fill("")
                        .map((_, index) => (
                          <div className="grid gap-1" key={index}>
                            <Skeleton className="w-full h-5" />
                            <Skeleton className="w-full h-8" />
                          </div>
                        ))}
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

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="flex-1 p-4">
              {!isLoading && (
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        alt={formData?.name}
                        src="/placeholder-avatar.jpg"
                      />
                      <AvatarFallback>{formData?.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle>{formData?.name}</CardTitle>
                      <CardDescription>{formData?.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
              )}
              <CardContent>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                      <div className="col-span-6 md:col-span-3 lg:col-span-2 grid gap-1">
                        <Label>Name</Label>
                        <Input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-span-6 md:col-span-3 lg:col-span-2 grid gap-1">
                        <Label>Email</Label>
                        <Input
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-span-6 md:col-span-3 lg:col-span-2 grid gap-1">
                        <Label>Google Address</Label>
                        <Input
                          name="google_address"
                          type="email"
                          value={formData.google_address}
                          onChange={handleChange}
                          placeholder="Google Email Address"
                        />
                      </div>

                      <div className="col-span-6 md:col-span-3 lg:col-span-2 grid gap-1">
                        <Label>Phone Number</Label>
                        <Input
                          name="phone_number"
                          value={formData.phone_number}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="grid gap-1 col-span-6 md:col-span-3">
                        <Label>Plate Number</Label>
                        <Input
                          name="plate_number"
                          value={formData.plate_number}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="grid gap-1 col-span-6 md:col-span-3">
                        <Label>City</Label>
                        <MultiSelect
                          options={cities}
                          onValueChange={(value) =>
                            handleMultiSelectChange("city", value)
                          }
                          defaultValue={
                            Array.isArray(formData.city) ? formData.city : []
                          } // Ensure defaultValue is an array
                          placeholder="Select City"
                          id="city"
                        />
                      </div>
                      <div className="grid gap-1 col-span-6 md:col-span-3">
                        <Label>Student Type</Label>
                        <MultiSelect
                          options={[
                            { value: "0", label: "Behind The Wheel" },
                            { value: "1", label: "One-on-One" },
                          ]}
                          onValueChange={(value) =>
                            handleMultiSelectChange("student_type", value)
                          }
                          defaultValue={
                            Array.isArray(formData.student_type)
                              ? formData.student_type
                              : []
                          } // Ensure defaultValue is an array
                          placeholder="Select Student Type"
                          id="student_type"
                        />
                      </div>
                      <div className="grid gap-1 col-span-6 md:col-span-3">
                        <Label>License Number</Label>
                        <Input
                          name="license_number"
                          value={formData.license_number}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-span-6 md:col-span-3 grid gap-1">
                        <Label>Password</Label>
                        <Input
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-span-6 md:col-span-3 grid gap-1">
                        <Label>Confirm Password</Label>
                        <Input
                          type="password"
                          name="password_confirmation"
                          value={formData.password_confirmation}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-col justify-start items-start gap-1 col-span-2">
                        <Label>Signature Path</Label>
                        {formData.signature_path != "" && (
                          <img src={formData.signature_path} />
                        )}
                        <div className="mt-4">
                          <SignatureComponent
                            onSave={handleSignatureSave}
                            onClear={handleSignatureClear}
                          />
                        </div>
                      </div>
                    </div>

                    <hr />

                    <div>
                      <Button type="submit">Update Profile</Button>
                    </div>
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

export default Profile;
