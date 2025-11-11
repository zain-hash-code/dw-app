import { useLocation, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { CheckCircle, ArrowLeft, Home } from "lucide-react";

const TransferSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { message, studentName, transferType } = location.state || {};

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
      <div className="max-w-md w-full">
        <Card className="text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl text-green-600">
              Transfer Successful!
            </CardTitle>
            <CardDescription className="text-base">
              {message || "Student has been transferred successfully"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {studentName && transferType && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-800">
                  <strong>{studentName}</strong> has been transferred to{" "}
                  <strong>{transferType}</strong>
                </p>
              </div>
            )}

            <div className="space-y-3">
              <Button
                onClick={handleGoBack}
                variant="outline"
                className="w-full"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
              <Button onClick={handleGoHome} className="w-full">
                <Home className="mr-2 h-4 w-4" />
                Go to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TransferSuccess;
