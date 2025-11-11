import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function StudentDetailsModal({ isOpen, onClose, student }) {
  if (!student) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="lg:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Student Details</DialogTitle>
          <DialogDescription>
            Details of the student assigned to this license.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <div>
            <Label>First Name</Label>
            <Input value={student.first_name || ""} disabled />
          </div>
          <div>
            <Label>Last Name</Label>
            <Input value={student.last_name || ""} disabled />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={student.email || ""} disabled />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={student.phone || ""} disabled />
          </div>
          <div>
            <Label>Date of Birth</Label>
            <Input value={student.date_of_birth || ""} disabled />
          </div>
          <div>
            <Label>Learner Permit Number</Label>
            <Input value={student.learner_permit_number || ""} disabled />
          </div>
          <div>
            <Label>Guardian Name</Label>
            <Input value={student.guardian_name || ""} disabled />
          </div>

          <div>
            <Label>Issue Date</Label>
            <Input value={student.issue_date || ""} disabled />
          </div>

          <div>
            <Label>Certificate Number</Label>
            <Input value={student.certificate_number || ""} disabled />
          </div>
          <div>
            <Label>Certificate Date</Label>
            <Input value={student.certificate_date || ""} disabled />
          </div>
          <div>
            <Label>Permit Expiration Date</Label>
            <Input value={student.permit_expiration_date || ""} disabled />
          </div>
          <div>
            <Label>City</Label>
            <Input value={student.city || ""} disabled />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
