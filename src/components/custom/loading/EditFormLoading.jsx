import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";

const EditFormLoading = () => {
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex">
                <div className="flex items-center justify-between">
                  <div className="grid gap-2">
                    <div>
                      <Skeleton className="h-8 w-48" />
                    </div>
                    <Skeleton className="h-4 w-64" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form className="grid grid-cols-4 gap-4">
                  {/* Name */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Email */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Password */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Password Confirmation */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Phone Number */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Plate Number */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* License Number */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-28 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* City */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-12 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Student Type */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Calendar */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Payment Type */}
                  <div className="col-span-2">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>

                  {/* Submit Button */}
                  <div className="col-span-4 mt-4 flex justify-end">
                    <Skeleton className="h-10 w-24" />
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditFormLoading;
