"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { InstructorPicker } from "@/components/ui/instructor-picker";
import useUserStore from "@/services/stores/userStore";

// Common timezones for the select dropdown
const timezones = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
  { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
  { value: "Europe/Paris", label: "Central European Time (CET)" },
  { value: "Europe/Berlin", label: "Central European Time (CET)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
  { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
  { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" },
  { value: "Australia/Perth", label: "Australian Western Time (AWT)" },
  { value: "Pacific/Auckland", label: "New Zealand Standard Time (NZST)" },
];

export function CalendarEditForm({
  open,
  onOpenChange,
  calendar,
  editForm,
  setEditForm,
  onSave,
  loading,
}) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { user } = useUserStore();

  const handleSave = async () => {
    if (onSave) {
      await onSave();
    }
  };

  // Form content JSX - inline to prevent re-creation
  const formContent = (
    <div className="space-y-4">
      <div>
        <Label htmlFor="summary">Calendar Name</Label>
        <Input
          id="summary"
          value={editForm.summary}
          onChange={(e) =>
            setEditForm({ ...editForm, summary: e.target.value })
          }
          placeholder="Enter calendar name"
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={editForm.description}
          onChange={(e) =>
            setEditForm({ ...editForm, description: e.target.value })
          }
          placeholder="Enter calendar description"
          rows={3}
        />
      </div>
      <div>
        <Label htmlFor="timezone">Time Zone</Label>
        <Select
          value={editForm.timeZone}
          onValueChange={(value) =>
            setEditForm({ ...editForm, timeZone: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a timezone" />
          </SelectTrigger>
          <SelectContent>
            {timezones.map((tz) => (
              <SelectItem key={tz.value} value={tz.value}>
                {tz.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {user?.role_id === 1 && (
        <div>
          <Label htmlFor="instructor">Assign to Instructor (Optional)</Label>
          <InstructorPicker
            value={editForm.instructor_id || ""}
            onChange={(value) =>
              setEditForm({ ...editForm, instructor_id: value })
            }
            placeholder="Select an instructor"
            searchPlaceholder="Search instructors..."
            emptyMessage="No instructors found."
            width="100%"
          />
        </div>
      )}
    </div>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => (
    <>
      <Button variant="outline" onClick={() => onOpenChange(false)}>
        Cancel
      </Button>
      <Button onClick={handleSave} disabled={loading}>
        {loading ? (
          <>
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </Button>
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-xl font-bold">
              Edit Calendar
            </DrawerTitle>
            <p className="text-sm text-muted-foreground">
              Update the calendar details. Click save when you&apos;re done.
            </p>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-4 pb-4">{formContent}</div>

          <DrawerFooter className="border-t bg-background">
            <div className="flex gap-2">
              <ActionButtons />
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop Dialog
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Calendar</DialogTitle>
          <DialogDescription>
            Update the calendar details. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        {formContent}
        <DialogFooter>
          <ActionButtons />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
