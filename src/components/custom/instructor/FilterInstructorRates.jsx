import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/modal";
import { DateRangePicker } from "@nextui-org/date-picker";
import { Filter } from "lucide-react";

const FilterInstructorRates = ({ onFilter, onClear }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [dateRange, setDateRange] = useState({ from: null, to: null });

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const handleFilter = () => {
    try {
      onFilter({
        month: selectedMonth,
        dateRange: dateRange
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error filtering instructor rates:", error);
    }
  };

  const handleClear = () => {
    try {
      setSelectedMonth("");
      setDateRange({ from: null, to: null });
      onClear();
    } catch (error) {
      console.error("Error clearing filters:", error); 
    }
  };

  return (
    <div>
      <Button onClick={() => setIsModalOpen(true)} size="icon">
        <Filter className="h-3 w-3 text-white" />
      </Button>

      <Modal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        placement="top-center"
      >
        <ModalContent>
          <ModalHeader>
            <h3>Filter Instructor Rates</h3>
          </ModalHeader>
          <ModalBody>
            <div className="grid gap-4 py-4">
              <div className="w-full">
                <label htmlFor="month" className="col-span-1 mb-4">
                  Select A Month
                </label>
                <Input
                  id="month"
                  name="month" 
                  type="month"
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  className="col-span-3 mt-2"
                  placeholder="Select Month"
                />
              </div>
            </div>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col gap-4">
                <label htmlFor="dateRange" className="col-span-1">
                  Select A Date Range
                </label>
                <DateRangePicker
                  label="Date range"
                  value={dateRange}
                  onChange={setDateRange}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={handleClear}
              variant="secondary"
              className="mr-2"
            >
              Clear
            </Button>
            <Button onClick={handleFilter}>
              Search
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default FilterInstructorRates;
