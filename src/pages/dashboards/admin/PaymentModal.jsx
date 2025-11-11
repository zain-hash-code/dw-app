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
import { Textarea } from "@/components/ui/textarea";
import { fetchInstructors, getInstructorsAndContractors } from "@/services/admin/instructorService";

import { format } from "date-fns";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function PaymentModal({
  isOpen,
  onClose,
  currentPayment,
  refreshPayments,
  savePayment,
  updatePayment,
}) {
  const [paymentData, setPaymentData] = useState({
    amount: "",
    note: "",
    payment_date: "",
    payment_type: "",
    user_id: null,
  });
  const { toast } = useToast();
  const [openInstructor, setOpenInstructor] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    const getInstructors = async () => {
      try {
        const result = await getInstructorsAndContractors();
     

        const instructorsData = result.map((item) => ({
          id: item.id,
          user_id: item.user.id,
          name: item.user.name,
          email: item.user.email,
          phone_number: item.phone_number || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
        }));
        setInstructors(instructorsData);

        // If there's a currentPayment, set the instructor
        if (currentPayment && currentPayment.user_id) {
          setSelectedInstructor(currentPayment.user_id);
        }
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
      }
    };

    if (isOpen) {
      getInstructors();

      if (currentPayment) {
        setPaymentData({
          id: currentPayment.id,
          amount: currentPayment.amount,
          note: currentPayment.note,
          payment_date: currentPayment.payment_date,
          payment_type: String(currentPayment.payment_type),
          user_id: currentPayment.user_id,
        });
        setSelectedInstructor(currentPayment.user_id);
      } else {
        const today = format(new Date(), "yyyy-MM-dd");
        setPaymentData({
          amount: "",
          note: "",
          payment_date: today,
          payment_type: "0",
          user_id: null,
        });
        setSelectedInstructor("");
      }
    }

    return () => {
      if (!isOpen) {
        setSelectedInstructor("");
        setPaymentData({
          amount: "",
          note: "",
          payment_date: "",
          payment_type: "",
          user_id: null,
        });
      }
    };
  }, [isOpen, currentPayment]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (value) => {
    setPaymentData((prev) => ({ ...prev, payment_type: value }));
  };

  const handleSavePayment = async () => {
    try {
      if (paymentData.id) {
        // Update existing payment
        await updatePayment(paymentData.id, paymentData);
        toast({
          title: "Payment updated successfully",
          description: "Payment details have been updated.",
        });
      } else {
        // Create new payment
        await savePayment(paymentData);
        toast({
          title: "Payment created successfully",
          description: "A new payment entry has been created.",
        });
      }
      onClose();
      refreshPayments();
    } catch (error) {
      console.error("Failed to save payment", error);
      toast({
        title: "Failed to save payment",
        description: "There was an error saving the payment.",
        variant: "error",
      });
    }
  };

  const handleInstructorChange = (instructorId) => {
    setSelectedInstructor(instructorId);
    setPaymentData((prev) => ({ ...prev, user_id: instructorId }));
    setOpenInstructor(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {paymentData.id ? "Edit Payment" : "Create Payment"}
          </DialogTitle>
          <DialogDescription>
            {paymentData.id
              ? "Update the payment details below."
              : "Fill in the details for the new payment entry."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="w-full">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              value={paymentData.amount}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="Payment Amount"
            />
          </div>
          <div className="w-full">
            <Label htmlFor="payment_type">Payment Type</Label>
            <Select
              className="w-full"
              value={paymentData.payment_type}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a Payment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="0">Recurring</SelectItem>
                  <SelectItem value="1">One Time</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full">
            <Label htmlFor="payment_date">Payment Date</Label>
            <Input
              id="payment_date"
              name="payment_date"
              type="date"
              value={paymentData.payment_date ? format(new Date(paymentData.payment_date), "yyyy-MM-dd") : ''}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="Payment Date"
            />
          </div>
          <div className="w-full">
            <Label htmlFor="user_id">Select User</Label>
            <div className="col-span-2">
              <Popover
                open={openInstructor}
                onOpenChange={setOpenInstructor}
                className="w-full"
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openInstructor}
                    className="w-full justify-between"
                  >
                    {selectedInstructor
                      ? instructors.find(
                          (instructor) =>
                            instructor.user_id === selectedInstructor
                        )?.name || "Select instructor..."
                      : "Select instructor..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  side="bottom"
                  align="left"
                  className="w-full max-h-[300px] overflow-auto p-0"
                >
                  <Command>
                    <CommandInput placeholder="Search instructor..." />
                    <CommandEmpty>No instructor found.</CommandEmpty>
                    <CommandGroup>
                      <CommandList>
                        {instructors.map((instructor) => (
                          <CommandItem
                            key={instructor.user_id}
                            value={instructor.name}
                            onSelect={() =>
                              handleInstructorChange(instructor.user_id)
                            }
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedInstructor === instructor.user_id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            <h4>
                              {instructor.name}{" "}
                              <span className="text-black/40">
                                ({instructor.license_number})
                              </span>
                            </h4>
                          </CommandItem>
                        ))}
                      </CommandList>
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              <input type="hidden" name="user_id" value={selectedInstructor} />
            </div>
          </div>
          <div className="w-full">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="note"
              name="note"
              value={paymentData.note}
              onChange={handleInputChange}
              className="col-span-3"
              placeholder="Additional Notes"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSavePayment}>
            {paymentData.id ? "Save changes" : "Create Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
