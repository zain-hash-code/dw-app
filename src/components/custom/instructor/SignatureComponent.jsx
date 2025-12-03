import React, { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

const SignatureComponent = ({ onSave, onClear }) => {
  const sigCanvas = useRef(null);

  const handleSignatureSave = () => {
    if (sigCanvas.current) {
      const signature = sigCanvas.current
        .getTrimmedCanvas()
        .toDataURL("image/png");
      onSave(signature);
    }
  };

  const handleSignatureClear = () => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
      onClear();
    }
  };

  return (
    <Dialog>
      <DialogTrigger>
        <Button type="button" variant="secondary">
          Create Signature
        </Button>
      </DialogTrigger>
      <DialogContent className={"w-full"}>
        <DialogHeader>
          <DialogTitle>Capture Signature</DialogTitle>
          <DialogDescription>
            Please provide your signature below.
          </DialogDescription>
        </DialogHeader>
        <div className="border rounded-md w-full h-full bg-white">
          <SignatureCanvas
            ref={sigCanvas}
            canvasProps={{
              className: "signatureCanvas w-full h-max",
              style: { backgroundColor: 'white' }
            }}
            penColor="black"
            backgroundColor="white"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <DialogClose asChild>
            <Button onClick={handleSignatureSave}>Save Signature</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleSignatureClear}>
            Clear
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SignatureComponent;
