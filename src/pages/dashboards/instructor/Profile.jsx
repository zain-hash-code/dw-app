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
  getSignatureUploadUrl,
  uploadSignatureToS3,
  getSignatureViewUrl,
} from "@/services/instructor/profileService";
// TODO: API endpoint not available yet - commenting out until backend is ready
// import { fetchCities } from "@/services/admin/cityService"; // Import fetchCities
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import SignatureComponent from "@/components/custom/instructor/SignatureComponent";
import { MultiSelect } from "@/components/ui/multi-select";
import { Separator } from "@/components/ui/separator";
import { 
  User, 
  Mail, 
  Phone, 
  Car, 
  MapPin, 
  GraduationCap, 
  FileText, 
  PenTool,
  Info
} from "lucide-react";

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cities, setCities] = useState([]); // State to store cities
  const [signatureViewUrl, setSignatureViewUrl] = useState(null); // URL to display signature
  // Hardcoded Virginia cities
  const virginiaCities = [
    { value: "alexandria-va", label: "Alexandria, VA" },
    { value: "arlington-va", label: "Arlington, VA" },
    { value: "chesapeake-va", label: "Chesapeake, VA" },
    { value: "hampton-va", label: "Hampton, VA" },
    { value: "lynchburg-va", label: "Lynchburg, VA" },
    { value: "newport-news-va", label: "Newport News, VA" },
    { value: "norfolk-va", label: "Norfolk, VA" },
    { value: "portsmouth-va", label: "Portsmouth, VA" },
    { value: "richmond-va", label: "Richmond, VA" },
    { value: "roanoke-va", label: "Roanoke, VA" },
    { value: "virginia-beach-va", label: "Virginia Beach, VA" },
    { value: "suffolk-va", label: "Suffolk, VA" },
    { value: "fairfax-va", label: "Fairfax, VA" },
    { value: "harrisonburg-va", label: "Harrisonburg, VA" },
    { value: "fredericksburg-va", label: "Fredericksburg, VA" },
    { value: "charlottesville-va", label: "Charlottesville, VA" },
    { value: "manassas-va", label: "Manassas, VA" },
    { value: "staunton-va", label: "Staunton, VA" },
    { value: "winchester-va", label: "Winchester, VA" },
    { value: "salem-va", label: "Salem, VA" },
  ];

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    plate_number: "",
    city: [],
    license_number: "",
    phone_number: "",
    signature_path: "",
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
        // Set hardcoded Virginia cities
        setCities(virginiaCities);
        
        // Map API response to form data (API response structure is flat at root level)
        const signaturePath = profileData.signature_path || "";
        const signatureViewUrlFromAPI = profileData.signature_view_url || null;
        
        console.log("📥 Profile data received:", profileData);
        console.log("📥 Signature path:", signaturePath);
        console.log("📥 Signature view URL:", signatureViewUrlFromAPI);
        
        // Extract name from user object
        const firstName = profileData.user?.first_name || "";
        const lastName = profileData.user?.last_name || "";
        const fullName = firstName && lastName 
          ? `${firstName} ${lastName}`.trim()
          : firstName || lastName || "";
        
        // Get license number from license object or license_number field
        const licenseNumber = profileData.license?.number || profileData.license_number || "";
        
        setFormData({
          name: fullName,
          email: profileData.user?.email || "",
          plate_number: profileData.plate_number || "",
          city: Array.isArray(profileData.city) ? profileData.city : [],
          license_number: licenseNumber,
          phone_number: profileData.phone || profileData.user?.phone || "",
          signature_path: signaturePath,
          student_type: Array.isArray(profileData.student_type) 
            ? profileData.student_type 
            : [], // Ensure student_type is an array (values: "BEHIND_THE_WHEEL", "ONE_ON_ONE")
        });

        // Use signature_view_url from profile response (automatically included by backend)
        if (signatureViewUrlFromAPI) {
          // Validate the URL - check if it contains the correct signature path
          if (signaturePath && signaturePath.startsWith("signatures/")) {
            const signatureFileName = signaturePath.split('/').pop();
            if (!signatureViewUrlFromAPI.includes("www.google.com") && 
                signatureViewUrlFromAPI.includes(signatureFileName)) {
              setSignatureViewUrl(signatureViewUrlFromAPI);
            } else {
              console.error("❌ Invalid signature_view_url from backend:", signatureViewUrlFromAPI);
              console.error("Expected signature path:", signaturePath);
            }
          } else {
            setSignatureViewUrl(signatureViewUrlFromAPI);
          }
        } else if (signaturePath && signaturePath.startsWith("data:image/")) {
          // Base64 data URL (backward compatibility)
          setSignatureViewUrl(signaturePath);
        } else if (signaturePath && (signaturePath.startsWith("http://") || signaturePath.startsWith("https://"))) {
          // Already a full URL - validate it's not malformed
          if (!signaturePath.includes("www.google.com")) {
            setSignatureViewUrl(signaturePath);
          } else {
            console.error("❌ Invalid signature URL in profile:", signaturePath);
          }
        } else {
          setSignatureViewUrl(null);
        }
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
      // Prepare update payload according to API documentation
      // Split name into first_name and last_name if needed
      const nameParts = formData.name.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";
      
      const updatePayload = {
        ...(firstName && { first_name: firstName }),
        ...(lastName && { last_name: lastName }),
        ...(formData.email && { email: formData.email }),
        ...(formData.phone_number && { phone: formData.phone_number }),
        ...(formData.plate_number !== undefined && { plate_number: formData.plate_number }),
        ...(formData.license_number && { license_number: formData.license_number }),
        ...(Array.isArray(formData.city) && formData.city.length > 0 && { city: formData.city }),
        ...(Array.isArray(formData.student_type) && formData.student_type.length > 0 && { student_type: formData.student_type }),
        ...(formData.signature_path && { signature_path: formData.signature_path }),
      };
      
      const updatedProfile = await updateProfile(updatePayload);
      setProfileData(updatedProfile);
      
      // Update signature view URL if profile response includes it (API response structure is flat at root level)
      const updatedSignatureViewUrl = updatedProfile.signature_view_url || null;
      if (updatedSignatureViewUrl) {
        setSignatureViewUrl(updatedSignatureViewUrl);
      }
      
      // Reconstruct name from user object (API response structure is flat at root level)
      const updatedFirstName = updatedProfile.user?.first_name || "";
      const updatedLastName = updatedProfile.user?.last_name || "";
      const updatedFullName = updatedFirstName && updatedLastName
        ? `${updatedFirstName} ${updatedLastName}`.trim()
        : updatedFirstName || updatedLastName || formData.name;
      
      // Get license number from license object or license_number field
      const updatedLicenseNumber = updatedProfile.license?.number || updatedProfile.license_number || "";
      
      setFormData({
        ...formData,
        name: updatedFullName,
        email: updatedProfile.user?.email || formData.email,
        phone_number: updatedProfile.phone || updatedProfile.user?.phone || formData.phone_number,
        plate_number: updatedProfile.plate_number || formData.plate_number,
        city: Array.isArray(updatedProfile.city)
          ? updatedProfile.city
          : formData.city,
        license_number: updatedLicenseNumber,
        student_type: Array.isArray(updatedProfile.student_type)
          ? updatedProfile.student_type
          : formData.student_type,
        signature_path: updatedProfile.signature_path || formData.signature_path,
      });
      
      toast({ title: "Profile updated successfully" });
    } catch (error) {
      setError(error.message);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.detail || 
                          error.message;
      toast({ 
        title: "Error updating profile", 
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  /**
   * Normalize content type (e.g., image/jpg -> image/jpeg)
   * The backend normalizes image/jpg to image/jpeg, so we should use the normalized value
   * @param {string} contentType - Original content type
   * @returns {string} - Normalized content type
   */
  const normalizeContentType = (contentType) => {
    // Normalize image/jpg to image/jpeg (backend does this, so we should match)
    if (contentType === "image/jpg") {
      return "image/jpeg";
    }
    return contentType;
  };

  /**
   * Convert base64 data URL to Blob
   * @param {string} dataUrl - Base64 data URL (e.g., "data:image/png;base64,...")
   * @returns {Blob}
   */
  const dataURLtoBlob = (dataUrl) => {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  /**
   * Handle signature save - upload to S3 and update profile
   * @param {string} signature - Base64 data URL from signature canvas
   */
  const handleSignatureSave = async (signature) => {
    try {
      // Convert base64 data URL to Blob
      const blob = dataURLtoBlob(signature);
      
      // Determine content type from blob and normalize it
      const rawContentType = blob.type || "image/png";
      const contentType = normalizeContentType(rawContentType);
      
      // Step 1: Get presigned upload URL (store the exact content_type we send)
      const { upload_url, file_path } = await getSignatureUploadUrl(contentType);
      
      // Step 2: Upload signature to S3 using the EXACT content_type that was sent in step 1
      await uploadSignatureToS3(upload_url, blob, contentType);
      
      // Step 3: Update profile with signature_path to get signature_view_url in response
      try {
        const updatedProfile = await updateProfile({ signature_path: file_path });
        console.log("✅ Profile updated with signature_path:", updatedProfile);
        
        // Get signature_view_url from updated profile response (API response structure is flat at root level)
        const updatedSignatureViewUrl = updatedProfile.signature_view_url || null;
        
        if (updatedSignatureViewUrl) {
          // Validate the URL
          const signatureFileName = file_path.split('/').pop();
          if (!updatedSignatureViewUrl.includes("www.google.com") && 
              updatedSignatureViewUrl.includes(signatureFileName)) {
            setSignatureViewUrl(updatedSignatureViewUrl);
          } else {
            console.error("❌ Invalid signature_view_url from backend:", updatedSignatureViewUrl);
            toast({ 
              title: "Signature uploaded", 
              description: "Signature saved, but preview unavailable. Please refresh the page.",
              variant: "default"
            });
          }
        } else {
          console.warn("⚠️ signature_view_url not in profile response");
          toast({ 
            title: "Signature uploaded", 
            description: "Signature saved successfully. Preview may require page refresh.",
            variant: "default"
          });
        }
        
        // Update formData with S3 file path
        setFormData({ ...formData, signature_path: file_path });
      } catch (updateError) {
        console.error("❌ Error updating profile with signature_path:", updateError);
        toast({ 
          title: "Upload succeeded", 
          description: "Signature uploaded but profile update failed. Please update profile manually.",
          variant: "destructive"
        });
        // Still update formData so user can manually save
        setFormData({ ...formData, signature_path: file_path });
      }
      
      toast({ 
        title: "Signature uploaded successfully",
        description: "Signature has been saved. Click 'Update Profile' to complete the update."
      });
    } catch (error) {
      console.error("Error uploading signature:", error);
      toast({ 
        title: "Error uploading signature", 
        description: error.response?.data?.detail || error.message,
        variant: "destructive"
      });
    }
  };

  const handleSignatureClear = () => {
    setFormData({ ...formData, signature_path: "" });
    setSignatureViewUrl(null);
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
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Personal Information Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <User className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Personal Information</h3>
                    </div>
                    <p className="text-sm text-muted-foreground -mt-2">
                      Update your personal details and contact information.
                    </p>
                    <Separator />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          Full Name
                        </Label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          className="h-11"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your first and last name as it appears on official documents.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          Email Address
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="your.email@example.com"
                          className="h-11"
                        />
                        <p className="text-xs text-muted-foreground">
                          This email will be used for account notifications and communications.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone_number" className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          Phone Number
                        </Label>
                        <Input
                          id="phone_number"
                          name="phone_number"
                          type="tel"
                          value={formData.phone_number}
                          onChange={handleChange}
                          placeholder="+1 (555) 123-4567"
                          className="h-11"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your primary contact number for scheduling and emergencies.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Professional Information Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <GraduationCap className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Professional Information</h3>
                    </div>
                    <p className="text-sm text-muted-foreground -mt-2">
                      Details about your teaching credentials and service areas.
                    </p>
                    <Separator />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="license_number" className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          License Number
                        </Label>
                        <Input
                          id="license_number"
                          name="license_number"
                          value={formData.license_number}
                          onChange={handleChange}
                          placeholder="DL123456"
                          className="h-11"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your driving instructor license number. This will create or update your license record.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="plate_number" className="flex items-center gap-2">
                          <Car className="h-4 w-4 text-muted-foreground" />
                          Vehicle Plate Number
                        </Label>
                        <Input
                          id="plate_number"
                          name="plate_number"
                          value={formData.plate_number}
                          onChange={handleChange}
                          placeholder="ABC1234"
                          className="h-11"
                        />
                        <p className="text-xs text-muted-foreground">
                          The license plate number of your primary teaching vehicle.
                        </p>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="city" className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          Service Areas
                        </Label>
                        <MultiSelect
                          id="city"
                          options={cities}
                          onValueChange={(value) =>
                            handleMultiSelectChange("city", value)
                          }
                          defaultValue={
                            Array.isArray(formData.city) ? formData.city : []
                          }
                          placeholder="Select cities where you provide services"
                        />
                        <p className="text-xs text-muted-foreground">
                          Select all cities where you offer driving instruction services.
                        </p>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="student_type" className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-muted-foreground" />
                          Instruction Types
                        </Label>
                        <MultiSelect
                          id="student_type"
                          options={[
                            { value: "BEHIND_THE_WHEEL", label: "Behind The Wheel" },
                            { value: "ONE_ON_ONE", label: "One-on-One Instruction" },
                          ]}
                          onValueChange={(value) =>
                            handleMultiSelectChange("student_type", value)
                          }
                          defaultValue={
                            Array.isArray(formData.student_type)
                              ? formData.student_type
                              : []
                          }
                          placeholder="Select the types of instruction you provide"
                        />
                        <p className="text-xs text-muted-foreground">
                          Choose the instruction types you offer. You can select multiple options.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Signature Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <PenTool className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Digital Signature</h3>
                    </div>
                    <p className="text-sm text-muted-foreground -mt-2">
                      Upload your digital signature for use on documents and contracts.
                    </p>
                    <Separator />
                    <div className="pt-2">
                      <div className="space-y-4">
                        {signatureViewUrl ? (
                          <div className="space-y-2">
                            <Label className="text-sm font-medium">Current Signature</Label>
                            <div className="border-2 border-dashed border-muted rounded-lg p-4 bg-muted/20">
                              <img 
                                src={signatureViewUrl} 
                                alt="Signature" 
                                className="max-w-full h-auto max-h-48 mx-auto object-contain"
                                onError={(e) => {
                                  console.error("❌ Failed to load signature image:", signatureViewUrl);
                                  e.target.style.display = 'none';
                                  const errorDiv = document.createElement('div');
                                  errorDiv.className = 'text-sm text-destructive p-3 border border-destructive/20 rounded bg-destructive/10';
                                  errorDiv.innerHTML = `
                                    <div class="flex items-center gap-2">
                                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                      </svg>
                                      <strong>Signature Preview Unavailable</strong>
                                    </div>
                                    <p class="text-xs mt-2">File path: ${formData.signature_path || 'N/A'}</p>
                                  `;
                                  e.target.parentNode.appendChild(errorDiv);
                                }}
                                onLoad={() => {
                                  console.log("✅ Signature image loaded successfully");
                                }}
                              />
                            </div>
                          </div>
                        ) : formData.signature_path ? (
                          <div className="flex items-start gap-2 p-3 border border-muted rounded-lg bg-muted/20">
                            <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div className="text-sm text-muted-foreground">
                              <strong>Signature Saved</strong>
                              <p className="text-xs mt-1">File path: {formData.signature_path}</p>
                              <p className="text-xs">Preview unavailable. Please refresh the page or contact support.</p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2 p-4 border border-dashed border-muted rounded-lg bg-muted/10">
                            <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div className="text-sm text-muted-foreground">
                              <strong>No signature uploaded</strong>
                              <p className="text-xs mt-1">Click the button below to create and upload your digital signature.</p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-3 flex-wrap">
                          <SignatureComponent
                            onSave={handleSignatureSave}
                            onClear={handleSignatureClear}
                          />
                          {formData.signature_path && (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={handleSignatureClear}
                              className="h-10"
                            >
                              Clear Signature
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground flex items-start gap-1">
                          <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                          Your signature will be used on official documents and contracts. Make sure it's clear and legible.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Separator />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Ready to save your changes?</p>
                      <p className="text-xs text-muted-foreground">
                        Review your information and click the button below to update your profile.
                      </p>
                    </div>
                    <Button 
                      type="submit" 
                      size="lg"
                      className="w-full sm:w-auto min-w-[140px]"
                    >
                      Update Profile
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

export default Profile;
