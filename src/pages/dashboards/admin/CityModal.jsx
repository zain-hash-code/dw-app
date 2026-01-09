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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { createCity, updateCity } from "@/services/admin/cityService";

export function CityModal({ isOpen, onClose, currentCity, refreshCities }) {
  const [cityData, setCityData] = useState({
    name: "",
    state: "",
    is_active: true,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (currentCity && currentCity.id) {
      setCityData({
        name: currentCity.name || "",
        state: currentCity.state || "",
        is_active: currentCity.is_active !== undefined ? currentCity.is_active : true,
      });
    } else {
      setCityData({
        name: "",
        state: "",
        is_active: true,
      });
    }
  }, [currentCity, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCityData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveCity = async () => {
    // Validation
    if (!cityData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "City name is required.",
        variant: "destructive",
      });
      return;
    }

    if (!cityData.state.trim()) {
      toast({
        title: "Validation Error",
        description: "State code is required.",
        variant: "destructive",
      });
      return;
    }

    if (cityData.state.trim().length !== 2) {
      toast({
        title: "Validation Error",
        description: "State code must be exactly 2 characters.",
        variant: "destructive",
      });
      return;
    }

    console.log("🔍 City data before save:", cityData);

    setLoading(true);
    try {
      if (currentCity && currentCity.id) {
        console.log("📤 Updating city with data:", cityData);
        await updateCity(currentCity.id, cityData);
        toast({
          title: "Success",
          description: "City updated successfully.",
        });
      } else {
        console.log("📤 Creating city with data:", cityData);
        await createCity(cityData);
        toast({
          title: "Success",
          description: "City created successfully.",
        });
      }
      onClose();
      refreshCities();
    } catch (error) {
      console.error("Failed to save city", error);
      
      // Handle validation errors from backend
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        const errorMessages = [];
        
        Object.entries(errorData).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => errorMessages.push(`${field}: ${msg}`));
          } else {
            errorMessages.push(`${field}: ${messages}`);
          }
        });
        
        toast({
          title: "Error",
          description: errorMessages.join(", ") || "Failed to save city.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to save city.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-[500px] dark:bg-gray-800 dark:border-gray-700"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="dark:text-white">
            {currentCity && currentCity.id ? "Edit City" : "Create City"}
          </DialogTitle>
          <DialogDescription className="dark:text-gray-400">
            {currentCity && currentCity.id
              ? "Update the city details below."
              : "Fill in the details for the new city."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* City Name */}
          <div className="w-full">
            <Label htmlFor="name" className="dark:text-white">City Name *</Label>
            <Input
              id="name"
              name="name"
              value={cityData.name}
              onChange={handleInputChange}
              placeholder="e.g., Ashburn"
              className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>

          {/* State Code */}
          <div className="w-full">
            <Label htmlFor="state" className="dark:text-white">State Code *</Label>
            <Input
              id="state"
              name="state"
              value={cityData.state}
              onChange={handleInputChange}
              placeholder="e.g., VA"
              maxLength={2}
              className="dark:bg-gray-700 dark:border-gray-600 dark:text-white uppercase"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Two-letter state code (e.g., VA, MD, DC)
            </p>
          </div>

          {/* Active Status */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="is_active" className="dark:text-white">Active Status</Label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Inactive cities won't appear in selection lists
              </p>
            </div>
            <Switch
              id="is_active"
              checked={cityData.is_active}
              onCheckedChange={(checked) =>
                setCityData((prev) => ({ ...prev, is_active: checked }))
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading} className="dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white">
            Cancel
          </Button>
          <Button onClick={handleSaveCity} disabled={loading} className="dark:bg-blue-600 dark:hover:bg-blue-700">
            {loading ? "Saving..." : currentCity && currentCity.id ? "Save Changes" : "Create City"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

