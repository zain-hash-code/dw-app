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
  console.log(currentPackage);
  const [packageData, setPackageData] = useState({
    name: "",
    price: "",
    status: 1,
    type: 1, // Default to the first package type
  });
  const { toast } = useToast();

  const packageTypes = [
    { label: "Behind the Wheel", value: 1 },
    { label: "One on One", value: 2 },
    { label: "Online Driver's Ed", value: 3 },
    { label: "Re-exam (Permit)", value: 4 },
    { label: "Re-exam (Road Test)", value: 5 },
  ];

  useEffect(() => {
    if (currentPackage) {
      setPackageData(currentPackage);
    } else {
      setPackageData({ name: "", price: "", status: 1, type: 1 });
    }
  }, [currentPackage]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPackageData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (value) => {
    setPackageData((prev) => ({ ...prev, type: parseInt(value) }));
  };

  const handleSavePackage = async () => {
    try {
      if (packageData.id) {
        await updatePackage(packageData.id, packageData);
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
        description: "There was an error saving the package.",
        status: "error",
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
            {packageData.id ? "Edit Package" : "Create Package"}
          </DialogTitle>
          <DialogDescription>
            {packageData.id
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
            />
          </div>
          <div className="w-full">
            <Label htmlFor="price">Package Price</Label>
            <Input
              id="price"
              name="price"
              type="number"
              value={packageData.price}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="Package Price"
            />
          </div>
          <div className="w-full">
            <Label htmlFor="type">Package Type</Label>
            <Select
              className="w-full"
              value={String(packageData.type)}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a Package Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {packageTypes.map((type) => (
                    <SelectItem key={type.value} value={String(type.value)}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSavePackage}>
            {packageData.id ? "Save changes" : "Create Package"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
