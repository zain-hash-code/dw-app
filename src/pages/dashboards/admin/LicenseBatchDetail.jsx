 import { useEffect, useState } from "react";
 import { useParams, useNavigate, Link } from "react-router-dom";
 import { ArrowLeft, Trash2 } from "lucide-react";
 import { useToast } from "@/components/ui/use-toast";
 import {
   getLicensesByBatch,
   deleteBatch,
 } from "@/services/admin/licenseService";

 import Topbar from "@/components/custom/admin/Topbar";
 import Sidebar from "@/components/custom/admin/Sidebar";
 import ServerSideDataTable from "@/components/custom/dashboard/admin/ServerSideDatatable";
 import { LicenseStatusModal } from "./LicenseStatusModal";

 import { Button } from "@/components/ui/button";
 import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
   CardFooter,
 } from "@/components/ui/card";
 import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
   DialogFooter,
   DialogDescription,
 } from "@/components/ui/dialog";
 import { Badge } from "@/components/ui/badge";

 export function LicenseBatchDetail() {
   const { id } = useParams();
   const navigate = useNavigate();
   const { toast } = useToast();

   const [batchDetails, setBatchDetails] = useState(null);
   const [licenses, setLicenses] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   // Pagination state for the licenses table
   const [currentPage, setCurrentPage] = useState(1);
   const [totalPages, setTotalPages] = useState(1);
   const [pageSize] = useState(10); // Or make it configurable

   // Modal states
   const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
   const [selectedLicense, setSelectedLicense] = useState(null);
   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

   const fetchData = async (page = 1) => {
     setLoading(true);
     setError(null);
     try {
       const response = await getLicensesByBatch(id, {
         page: page,
         per_page: pageSize,
       });
       setBatchDetails(response.batch);
       setLicenses(response.licenses.data || []);
       setTotalPages(response.licenses.last_page || 1);
       setCurrentPage(response.licenses.current_page || 1);
     } catch (err) {
       console.error("Failed to fetch batch details:", err);
       setError("Failed to load batch details. The batch may not exist.");
       toast({
         title: "Error",
         description: "Could not fetch batch details.",
         variant: "destructive",
       });
     } finally {
       setLoading(false);
     }
   };

   useEffect(() => {
     fetchData(currentPage);
   }, [id, currentPage]);

   const handlePageChange = (newPage) => {
     setCurrentPage(newPage);
   };

   const openStatusModal = (license) => {
     setSelectedLicense(license);
     setIsStatusModalOpen(true);
   };

   const handleDeleteBatch = async () => {
     if (!batchDetails) return;
     try {
       await deleteBatch(batchDetails.id);
       toast({
         title: "Success",
         description: `Batch #${batchDetails.id} has been deleted.`,
       });
       setIsDeleteModalOpen(false);
       navigate(-1); // Go back to the previous page
     } catch (error) {
       console.error("Failed to delete batch", error);
       toast({
         title: "Error",
         description: error.response?.data?.message || "Failed to delete batch",
         variant: "destructive",
       });
     }
   };

   const licenseStatusMap = {
     1: { label: "Active", variant: "default" },
     2: { label: "Assigned", variant: "outline" },
     3: { label: "Voided", variant: "secondary" },
     4: { label: "Expired", variant: "destructive" },
   };

   const licensesColumns = [
     { accessorKey: "id", header: "ID" },
     { accessorKey: "license_number", header: "License Number" },
     {
       accessorKey: "instructor",
       header: "Assigned To",
       cell: ({ row }) => row.original.instructor?.name || "N/A",
     },
     {
       accessorKey: "status",
       header: "Status",
       cell: ({ row }) => {
         const statusInfo = licenseStatusMap[row.original.status] || {
           label: "Unknown",
           variant: "outline",
         };
         return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
       },
     },
     {
       accessorKey: "created_at",
       header: "Created At",
       cell: ({ row }) =>
         new Date(row.original.created_at).toLocaleDateString(),
     },
     {
       id: "actions",
       header: "Actions",
       cell: ({ row }) => (
         <Button
           variant="secondary"
           size="sm"
           onClick={() => openStatusModal(row.original)}
         >
           Status
         </Button>
       ),
     },
   ];

   if (loading && !batchDetails) {
     return (
       <div className="flex h-screen items-center justify-center">
         <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
       </div>
     );
   }

   if (error) {
     return (
       <div className="flex h-screen flex-col items-center justify-center gap-4">
         <p className="text-red-500">{error}</p>
         <Button onClick={() => navigate(-1)}>
           <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
         </Button>
       </div>
     );
   }

   return (
     <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] grid-cols-1">
       <Sidebar />
       <div className="flex flex-col">
         <Topbar />
         <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
           <Card>
             <CardHeader>
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                 <div>
                   <CardTitle className="text-xl sm:text-2xl">
                     License Batch Details
                   </CardTitle>
                   <CardDescription>
                     Viewing licenses for Batch #{batchDetails?.id}
                   </CardDescription>
                 </div>
                 <Button asChild variant="outline" size="sm">
                   <Link to={-1}>
                     <ArrowLeft className="mr-2 h-4 w-4" />
                     Back to Batches
                   </Link>
                 </Button>
               </div>
             </CardHeader>
             <CardContent>
               {batchDetails && (
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 mb-6 text-left">
                   <div>
                     <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                       Batch ID
                     </p>
                     <p className="font-semibold text-base sm:text-lg">
                       {batchDetails.id}
                     </p>
                   </div>
                   <div>
                     <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                       Range
                     </p>
                     <p className="font-semibold text-base sm:text-lg">
                       {batchDetails.from} - {batchDetails.to}
                     </p>
                   </div>
                   <div>
                     <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                       Count
                     </p>
                     <p className="font-semibold text-base sm:text-lg">
                       {parseInt(batchDetails.to) -
                         parseInt(batchDetails.from) +
                         1}
                     </p>
                   </div>
                 </div>
               )}

               <div className="mt-6 pt-6 border-t">
                 <h3 className="text-lg sm:text-xl font-semibold mb-4">
                   Licenses in this Batch
                 </h3>
                 <div className="overflow-x-auto rounded-lg border">
                   <ServerSideDataTable
                     data={licenses}
                     columns={licensesColumns}
                     loading={loading}
                     totalPages={totalPages}
                     currentPage={currentPage}
                     onPageChange={handlePageChange}
                     pageSize={pageSize}
                     showFilter={false}
                   />
                 </div>
               </div>
             </CardContent>
             <CardFooter className="flex justify-end border-t pt-6">
               <Button
                 variant="destructive"
                 onClick={() => setIsDeleteModalOpen(true)}
               >
                 <Trash2 className="h-4 w-4 mr-2" />
                 Delete Batch
               </Button>
             </CardFooter>
           </Card>
         </main>
       </div>

       {/* Modals */}
       <LicenseStatusModal
         isOpen={isStatusModalOpen}
         onClose={() => setIsStatusModalOpen(false)}
         license={selectedLicense}
         refreshLicenses={() => fetchData(currentPage)}
       />

       <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
         <DialogContent>
           <DialogHeader>
             <DialogTitle>Delete Batch</DialogTitle>
             <DialogDescription>
               Are you sure you want to delete batch #{batchDetails?.id}? This
               action is permanent and cannot be undone.
             </DialogDescription>
           </DialogHeader>
           <DialogFooter className="mt-4">
             <Button
               variant="outline"
               onClick={() => setIsDeleteModalOpen(false)}
             >
               Cancel
             </Button>
             <Button variant="destructive" onClick={handleDeleteBatch}>
               Confirm Delete
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
     </div>
   );
 }

 export default LicenseBatchDetail;