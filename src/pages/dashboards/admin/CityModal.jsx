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
// TODO: API endpoint not available yet - commenting out until backend is ready
// import { createCity, updateCity } from "@/services/admin/cityService";

export function CityModal({ isOpen, onClose, currentCity, refreshCities }) {
  const [cityData, setCityData] = useState({ name: "" });
  const { toast } = useToast();

  useEffect(() => {
    if (currentCity) {
      setCityData(currentCity);
    } else {
      setCityData({ name: "" });
    }
  }, [currentCity]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCityData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveCity = async () => {
    // TODO: API endpoint not available yet - commenting out until backend is ready
    toast({
      title: "City API not available",
      description: "City API endpoint is not available yet.",
      variant: "destructive",
    });
    // try {
    //   if (cityData.id) {
    //     await updateCity(cityData.id, cityData);
    //     toast({
    //       title: "City updated successfully",
    //       description: "City details have been updated.",
    //     });
    //   } else {
    //     await createCity(cityData);
    //     toast({
    //       title: "City created successfully",
    //       description: "A new city has been created.",
    //     });
    //   }
    //   onClose();
    //   refreshCities();
    // } catch (error) {
    //   console.error("Failed to save city", error);
    //   toast({
    //     title: "Failed to save city",
    //     description: "There was an error saving the city.",
    //     status: "error",
    //   });
    // }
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
          <DialogTitle>{cityData.id ? "Edit City" : "Create City"}</DialogTitle>
          <DialogDescription>
            {cityData.id
              ? "Update the city details below."
              : "Fill in the details for the new city."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="w-full">
            <Label htmlFor="name">City Name</Label>
            <Input
              id="name"
              name="name"
              value={cityData.name}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="City Name"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSaveCity}>
            {cityData.id ? "Save changes" : "Create City"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
