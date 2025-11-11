import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { fetchFluentformLog } from "../../../services/admin/fluentformLogService";
import { Textarea } from "@nextui-org/react";

const ViewFluentFormLog = () => {
  const [logData, setLogData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requestDataFields, setRequestDataFields] = useState({});
  const { id } = useParams();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetchFluentformLog(id);
        const data = response
        setLogData(data);
        console.log(data);
        if (data.request_data) {
          try {
            const parsedData = JSON.parse(data.request_data);
            setRequestDataFields(parsedData);
          } catch (e) {
            console.error("Error parsing request_data JSON:", e);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card className="flex-1 p-4">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-48 h-6" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Array(6)
                        .fill("")
                        .map((_, index) => (
                          <div className="grid gap-1" key={index}>
                            <Skeleton className="w-full h-5" />
                            <Skeleton className="w-full h-8" />
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full space-y-4">
            <Card className="flex-1 p-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Fluent Form Log Details</CardTitle>
                    <CardDescription>
                      View form submission details
                    </CardDescription>
                  </div>
                  <Badge
                    variant={
                      logData?.status === "success" ? "success" : "destructive"
                    }
                  >
                    {logData?.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="grid gap-1">
                    <Label>Name</Label>
                    <Input value={logData?.name || ""} readOnly />
                  </div>

                  <div className="grid gap-1">
                    <Label>Created At</Label>
                    <Input
                      value={
                        new Date(logData?.created_at).toLocaleString() || ""
                      }
                      readOnly
                    />
                  </div>

                  <div className="grid gap-1">
                    <Label>Pending Student ID</Label>
                    <Input value={logData?.pending_student_id || ""} readOnly />
                  </div>

                  <div className="grid gap-1">
                    <Label>Student ID</Label>
                    <Input
                      value={logData?.student_id || "Not assigned"}
                      readOnly
                    />
                  </div>

                  <div className="grid gap-1 bg-white col-span-2">
                    <Label>Action</Label>
                    <Input className="text-md w-full bg-white" value={logData?.action || ""} readOnly />
                  </div>
                </div>
              </CardContent>
            </Card>

            {Object.keys(requestDataFields).length > 0 && (
              <Card className="flex-1 p-4">
                <CardHeader>
                  <CardTitle>Submission Data</CardTitle>
                  <CardDescription>
                    Form submission details and user inputs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(requestDataFields).map(([key, value]) => (
                      <div className="grid gap-1" key={key}>
                        <Label>
                          {key
                            .split("_")
                            .map(
                              (word) =>
                                word.charAt(0).toUpperCase() + word.slice(1)
                            )
                            .join(" ")}
                        </Label>
                        <Input
                          value={
                            typeof value === "object"
                              ? JSON.stringify(value)
                              : value || ""
                          }
                          readOnly
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ViewFluentFormLog;
