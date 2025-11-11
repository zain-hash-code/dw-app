import React, { useEffect, useState, useRef } from "react";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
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
} from "@/services/admin/profileService";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    plate_number: "",
    license_number: "",
    phone_number: "",
    signature_path: "",
    password: "",
    password_confirmation: "",
  });

  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchProfile();
        setProfileData(data);
        setFormData({
          name: data.name || "",
          email: data.email || "",
          password: "",
          password_confirmation: "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedProfile = await updateProfile(formData);
      setProfileData(updatedProfile);
      toast({ title: "Profile updated successfully" });
    } catch (error) {
      console.log('res',error)
      if (error && error.status === 422) {
        const errorMessage = error.data.errors.password
          ? error.data.errors.password[0]
          : "Failed to update profile";
        setError(errorMessage);
        toast({ title: "Error updating profile: "+ errorMessage, description: errorMessage });
      } else {
        setError(error.message);
        toast({ title: "Error updating profile", description: error.message });
      }
    }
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
                      <div className="col-span-6 md:col-span-3 grid gap-1">
                        <Label>Name</Label>
                        <Input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-span-6 md:col-span-3 grid gap-1">
                        <Label>Email</Label>
                        <Input
                          name="email"
                          value={formData.email}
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
