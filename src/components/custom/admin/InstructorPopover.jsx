import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { fetchInstructors } from "@/services/admin/instructorService";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

const InstructorPopover = ({ selectedInstructor, setSelectedInstructor }) => {
  const [openInstructor, setOpenInstructor] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    const getInstructors = async () => {
      try {
        const result = await fetchInstructors();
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
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
      }
    };

    getInstructors();
  }, []);

  const handleInstructorChange = (instructorId) => {
    setSelectedInstructor(instructorId);
    // Don't close the popover automatically; let the user decide when to close it
  };

  return (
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
          onClick={() => setOpenInstructor(!openInstructor)}
        >
          {selectedInstructor
            ? instructors.find(
                (instructor) => instructor.user_id === selectedInstructor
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
                  onSelect={() => handleInstructorChange(instructor.user_id)}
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
  );
};

export default InstructorPopover;
