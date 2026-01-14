import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { createPackage, updatePackage } from "@/services/admin/packageService";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PackageModal({
  isOpen,
  onClose,
  currentPackage,
  refreshPackages,
}) {
  console.log("📦 Current package:", currentPackage);
  const [packageData, setPackageData] = useState({
    name: "",
    price: "",
    type: "TeenBTW",
  });
  const { toast } = useToast();

  // Package types from Django backend
  const packageTypes = [
    { label: "Teens Behind The Wheel (License Program)", value: "TeenBTW" },
    { label: "Adults Behind The Wheel (License Program)", value: "AdultBTW" },
    { label: "One on One Driving Packages (for Learners)", value: "OneOnOne" },
    { label: "Online Driver's Ed", value: "OnlineDriversEd" },
    { label: "Waiver (Get your License)", value: "Waiver" },
    {
      label: "Re-Examination Courses (Failed 3 times in DMV)",
      value: "ReExamCourse",
    },
    { label: "DMV Road Test (Rent our car)", value: "DMVRoadTest" },
    {
      label: "Driver Improvement Clinic Online Course",
      value: "DriverImprovement",
    },
    {
      label: "Re-Examination for Road Test (3X failed DMV road test)",
      value: "ReExamRoadTest",
    },
  ];

  useEffect(() => {
    if (currentPackage) {
      setPackageData({
        name: currentPackage.name || "",
        price: currentPackage.price || "",
        type: currentPackage.type || "TeenBTW",
      });
    } else {
      setPackageData({ name: "", price: "", type: "TeenBTW" });
    }
  }, [currentPackage]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPackageData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (value) => {
    setPackageData((prev) => ({ ...prev, type: value }));
  };

  const handleSavePackage = async () => {
    try {
      // Validate required fields
      if (!packageData.name || !packageData.price || !packageData.type) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return;
      }

      if (currentPackage?.id) {
        await updatePackage(currentPackage.id, packageData);
        toast({
          title: "Package updated successfully",
          description: "Package details have been updated.",
        });
      } else {
        await createPackage(packageData);
        toast({
          title: "Package created successfully",
          description: "A new package has been created.",
        });
      }
      onClose();
      refreshPackages();
    } catch (error) {
      console.error("Failed to save package", error);
      toast({
        title: "Failed to save package",
        description:
          error.response?.data?.detail ||
          error.message ||
          "There was an error saving the package.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-[425px]"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {currentPackage?.id ? "Edit Package" : "Create Package"}
          </DialogTitle>
          <DialogDescription>
            {currentPackage?.id
              ? "Update the package details below."
              : "Fill in the details for the new package."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="w-full">
            <Label htmlFor="name">Package Name</Label>
            <Input
              id="name"
              name="name"
              value={packageData.name}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="Package Name"
              required
            />
          </div>
          <div className="w-full">
            <Label htmlFor="price">Package Price ($)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={packageData.price}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="0.00"
              required
            />
          </div>
          <div className="w-full">
            <Label htmlFor="type">Package Type</Label>
            <Select
              className="w-full"
              value={packageData.type}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a Package Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {packageTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSavePackage}>
            {currentPackage?.id ? "Save changes" : "Create Package"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
