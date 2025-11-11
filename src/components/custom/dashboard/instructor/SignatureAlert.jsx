import { Terminal } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "react-router-dom";

const SignatureAlert = () => {
  return (
    <Alert>
      <Terminal className="h-4 w-4" />
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>
        You are missing your signature. Please provide your signature to the
        system through{" "}
        <Link to="/instructor/profile" className="underline">
          here
        </Link>
      </AlertDescription>
    </Alert>
  );
};

export default SignatureAlert;
