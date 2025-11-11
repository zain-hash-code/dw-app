import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  createLicense,
  updateLicense,
  fetchLicenseBatches,
} from "@/services/admin/licenseService";
import { useToast } from "@/components/ui/use-toast";
import InstructorPopover from "@/components/custom/admin/InstructorPopover";
import { DialogDescription } from "@headlessui/react";
import { Badge, InfoIcon } from "lucide-react";

export function LicenseModal({
  isOpen,
  onClose,
  currentLicense,
  refreshLicenses,
  bundleId,
  remainingLicenses,
}) {
  const [formData, setFormData] = useState({
    assigned_to: "",
    from_range: "",
    to_range: "",
    notes: "",
    received_by: "DMV",
    bundle_id: bundleId,
  });
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [bundleDetails, setBundleDetails] = useState(null);
  const [rangeError, setRangeError] = useState("");

  // Fetch bundle details when the modal opens
  useEffect(() => {
    if (isOpen && bundleId) {
      fetchBundleDetails();
    }
  }, [isOpen, bundleId]);

  const fetchBundleDetails = async () => {
    try {
      const response = await fetchLicenseBatches(bundleId);
      if (response && response.bundle) {
        setBundleDetails(response.bundle);
      }
    } catch (error) {
      console.error("Failed to fetch bundle details:", error);
      toast({
        title: "Error",
        description: "Failed to fetch bundle details for validation",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (currentLicense) {
      setFormData({
        assigned_to: currentLicense.assigned_to || "",
        from_range: currentLicense.from_range || "",
        to_range: currentLicense.to_range || "",
        notes: currentLicense.notes || "",
        received_by: currentLicense.received_by || "",
        bundle_id: bundleId,
      });
      setSelectedInstructor(currentLicense.assigned_to || null);
    }
  }, [currentLicense]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Validate range when from_range or to_range changes
    if (name === "from_range" || name === "to_range") {
      validateRange(
        name === "from_range" ? value : formData.from_range,
        name === "to_range" ? value : formData.to_range
      );
    }
  };

  // Validate that the range is within the bundle's range
  const validateRange = (fromValue, toValue) => {
    setRangeError("");

    if (!bundleDetails) return;

    try {
      const from = parseInt(fromValue);
      const to = parseInt(toValue);
      const bundleFrom = parseInt(bundleDetails.from);
      const bundleTo = parseInt(bundleDetails.to);

      if (isNaN(from) || isNaN(to) || isNaN(bundleFrom) || isNaN(bundleTo)) {
        return; // Not enough valid data to validate
      }

      // Check if range is within bundle limits
      if (from < bundleFrom) {
        setRangeError(
          `From value must be at least ${bundleFrom} (bundle minimum)`
        );
      } else if (to > bundleTo) {
        setRangeError(`To value must not exceed ${bundleTo} (bundle maximum)`);
      } else if (from > to) {
        setRangeError("From value must be less than or equal to To value");
      }
    } catch (error) {
      console.error("Error validating range:", error);
    }
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      assigned_to: selectedInstructor || "",
    }));
  }, [selectedInstructor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const fromRange = parseInt(formData.from_range);
      const toRange = parseInt(formData.to_range);

      // Bundle range validation
      if (bundleDetails) {
        const bundleFrom = parseInt(bundleDetails.from);
        const bundleTo = parseInt(bundleDetails.to);

        if (fromRange < bundleFrom || toRange > bundleTo) {
          toast({
            title: "Error",
            description: `Range must be within bundle limits (${bundleFrom}-${bundleTo})`,
            variant: "destructive",
          });
          return;
        }
      }

      if (remainingLicenses < 1) {
        toast({
          title: "Error",
          description: "Not enough licenses available in this bundle",
          variant: "destructive",
        });
        return;
      }

      if (fromRange > toRange) {
        toast({
          title: "Error",
          description: "From range must be less than To range",
          variant: "destructive",
        });
        return;
      }

      if (currentLicense?.id) {
        // Update existing license
        await updateLicense(currentLicense.id, formData);
        toast({
          title: "Success",
          description: "License updated successfully",
        });
      } else {
        // Create new license
        await createLicense(formData);
        toast({
          title: "Success",
          description: "License created successfully",
        });
        setFormData({
          assigned_to: "",
          from_range: "",
          to_range: "",
          notes: "",
          bundle_id: bundleId,
        });
      }

      refreshLicenses();

      onClose();
    } catch (error) {
      console.error("Error saving license:", error);
      toast({
        title: "Error",
        description:
          "Failed to save license. " +
          (error.response?.data?.error || error.message),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {currentLicense?.id ? "Edit License" : "Create License"}
          </DialogTitle>
          {bundleDetails && (
            <p className="text-sm text-muted-foreground mt-1">
              Bundle Range: {bundleDetails.from} - {bundleDetails.to}
            </p>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="assigned_to" className="text-right">
                Assigned To
              </Label>
              <div className="col-span-3">
                <InstructorPopover
                  selectedInstructor={selectedInstructor}
                  setSelectedInstructor={setSelectedInstructor}
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Range</Label>
              <div className="col-span-3 flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <Input
                    id="from_range"
                    name="from_range"
                    type="number"
                    value={formData.from_range}
                    onChange={handleChange}
                    className="flex-1"
                    placeholder="From"
                    required
                  />
                  <span>to</span>
                  <Input
                    id="to_range"
                    name="to_range"
                    type="number"
                    value={formData.to_range}
                    onChange={handleChange}
                    className="flex-1"
                    placeholder="To"
                    required
                  />
                </div>
                {rangeError && (
                  <p className="text-sm text-destructive">{rangeError}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notes" className="text-right">
                Notes
              </Label>
              <Textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="col-span-3"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !!rangeError}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
