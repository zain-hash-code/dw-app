import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import { MultiPackages } from "@/components/ui/multi-packages";
import { Checkbox } from "@/components/ui/checkbox";
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { assignStudentToContractor } from "@/services/admin/contractorService";

// Hardcoded package types (same as instructor module)
const PACKAGE_TYPES = [
  { id: "TeenBTW", name: "Teen Behind the Wheel", price: "500.00" },
  { id: "AdultBTW", name: "Adult Behind the Wheel", price: "500.00" },
  { id: "ReExamLessons", name: "Re-Exam Lessons", price: "100.00" },
  { id: "Refresher", name: "Refresher Course", price: "300.00" },
  { id: "OneOnOne", name: "One-on-One Lessons", price: "300.00" },
];

const formSchema = z.object({
  first_name: z.string().min(2, { message: "First name must be at least 2 characters." }),
  last_name: z.string().min(2, { message: "Last name must be at least 2 characters." }),
  middle_name: z.string().optional(),
  email: z.string().email({ message: "Invalid email address." }).optional().or(z.literal("")),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
  permit_number: z.string().optional(),
  permit_issue_date: z.string().optional(),
  permit_expiration_date: z.string().optional(),
  city: z.string().optional(),
  zip_code: z.string().optional(),
  guardian_name: z.string().optional(),
  certificate_number: z.string().optional(),
  payment_methods: z.array(z.string()).optional(),
  status: z.string().optional(),
  packages: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export function CreateStudentModal({ isOpen, onClose, contractorId, onSuccess }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      middle_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      permit_number: "",
      permit_issue_date: "",
      permit_expiration_date: "",
      city: "",
      zip_code: "",
      guardian_name: "",
      certificate_number: "",
      status: "ACTIVE",
      notes: "",
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare packages data for Django API
      const packagesData = selectedPackages.map(pkgId => {
        const pkg = PACKAGE_TYPES.find(p => p.id === pkgId);
        return {
          package_type: pkgId,
          price: pkg?.price || "0.00"
        };
      });

      // Prepare student data according to CONTRACTORS.md API specification
      const studentData = {
        first_name: data.first_name,
        last_name: data.last_name,
        middle_name: data.middle_name || null,
        email: data.email || null,
        phone: data.phone || null,
        date_of_birth: data.date_of_birth || null,
        permit_number: data.permit_number || null,
        permit_issue_date: data.permit_issue_date || null,
        permit_expiration_date: data.permit_expiration_date || null,
        city: data.city || null,
        zip_code: data.zip_code || null,
        guardian_name: data.guardian_name || null,
        certificate_number: data.certificate_number || null,
        payment_methods: selectedPaymentMethods.length > 0 ? selectedPaymentMethods : [],
        status: data.status || "ACTIVE",
        packages: packagesData,
        notes: data.notes || null,
      };

      console.log("Creating student with data:", studentData);

      const response = await assignStudentToContractor(contractorId, studentData);
      
      toast({
        title: "Success",
        description: "Student created and assigned to contractor successfully.",
      });

      // Reset form and close modal
      reset();
      setSelectedPackages([]);
      setSelectedPaymentMethods([]);
      onClose();
      
      // Call success callback to refresh data
      if (onSuccess) {
        onSuccess(response);
      }

    } catch (error) {
      console.error("Failed to create student:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message || "Failed to create student.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setSelectedPackages([]);
    setSelectedPaymentMethods([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Student</DialogTitle>
          <DialogDescription>
            Create a new student and assign them to this contractor.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <Label htmlFor="first_name">First Name *</Label>
              <Input
                {...register("first_name")}
                placeholder="First Name"
                id="first_name"
              />
              {errors.first_name && (
                <p className="text-sm text-red-500 mt-1">{errors.first_name.message}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <Label htmlFor="last_name">Last Name *</Label>
              <Input
                {...register("last_name")}
                placeholder="Last Name"
                id="last_name"
              />
              {errors.last_name && (
                <p className="text-sm text-red-500 mt-1">{errors.last_name.message}</p>
              )}
            </div>

            {/* Middle Name */}
            <div>
              <Label htmlFor="middle_name">Middle Name</Label>
              <Input
                {...register("middle_name")}
                placeholder="Middle Name"
                id="middle_name"
              />
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                {...register("email")}
                placeholder="Email"
                type="email"
                id="email"
              />
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                {...register("phone")}
                placeholder="Phone"
                id="phone"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <Label htmlFor="date_of_birth">Date of Birth</Label>
              <Input
                {...register("date_of_birth")}
                type="date"
                id="date_of_birth"
              />
            </div>

            {/* Permit Number */}
            <div>
              <Label htmlFor="permit_number">Permit Number</Label>
              <Input
                {...register("permit_number")}
                placeholder="Permit Number"
                id="permit_number"
              />
            </div>

            {/* Permit Issue Date */}
            <div>
              <Label htmlFor="permit_issue_date">Permit Issue Date</Label>
              <Input
                {...register("permit_issue_date")}
                type="date"
                id="permit_issue_date"
              />
            </div>

            {/* Permit Expiration Date */}
            <div>
              <Label htmlFor="permit_expiration_date">Permit Expiration Date</Label>
              <Input
                {...register("permit_expiration_date")}
                type="date"
                id="permit_expiration_date"
              />
            </div>

            {/* City */}
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                {...register("city")}
                placeholder="City"
                id="city"
              />
            </div>

            {/* Zip Code */}
            <div>
              <Label htmlFor="zip_code">Zip Code</Label>
              <Input
                {...register("zip_code")}
                placeholder="Zip Code"
                id="zip_code"
              />
            </div>

            {/* Guardian Name */}
            <div>
              <Label htmlFor="guardian_name">Guardian Name</Label>
              <Input
                {...register("guardian_name")}
                placeholder="Guardian Name"
                id="guardian_name"
              />
            </div>

            {/* Certificate Number */}
            <div>
              <Label htmlFor="certificate_number">Certificate Number</Label>
              <Input
                {...register("certificate_number")}
                placeholder="Certificate Number"
                id="certificate_number"
              />
            </div>
          </div>

          {/* Packages */}
          <div>
            <Label htmlFor="packages">Packages</Label>
            <MultiPackages
              options={PACKAGE_TYPES.map((pkg) => ({
                value: pkg.id,
                label: `${pkg.name} - $${pkg.price}`,
              }))}
              onValueChange={setSelectedPackages}
              placeholder="Select packages..."
              defaultValue={selectedPackages}
            />
          </div>

          {/* Payment Methods */}
          <div>
            <Label htmlFor="payment_methods">Payment Methods</Label>
            <MultiSelect
              options={[
                { value: "Venmo", label: "Venmo" },
                { value: "Zelle", label: "Zelle" },
                { value: "Square", label: "Credit Card" },
                { value: "Check", label: "Check" },
                { value: "Cash", label: "Cash" },
              ]}
              onValueChange={setSelectedPaymentMethods}
              placeholder="Select payment methods..."
              defaultValue={selectedPaymentMethods}
            />
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Input
              {...register("notes")}
              placeholder="Assignment notes (optional)"
              id="notes"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <Spinner size={20} /> : "Create Student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateStudentModal;