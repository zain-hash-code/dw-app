import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchStudents(params) {
  console.log('📥 Fetching students with params:', params);
  return axios
    .get("/admin/students", { params })
    .then((response) => {
      console.log('✅ Students fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching students:', error);
      throw error;
    });
}

export function deleteStudent(studentId) {
  console.log('🗑️ Deleting student:', studentId);
  return axios
    .delete(`/admin/students/${studentId}`)
    .then((response) => {
      console.log('✅ Student deleted');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error deleting student:', error);
      throw error;
    });
}

export function processCheckRevenueStatus(studentId) {
  console.log('💰 Checking revenue status for student:', studentId);
  return axios
    .get(`/admin/students/${studentId}/check-revenue`)
    .then((response) => {
      console.log('✅ Revenue status checked:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error checking revenue status:', error);
      throw error;
    });
}

export const syncStudentPackages = async (studentId, packages) => {
  console.log('🔄 Syncing packages for student:', studentId, packages);
  return axios
    .post(`/admin/students/${studentId}/sync-packages`, { packages })
    .then((response) => {
      console.log('✅ Packages synced:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error syncing packages:', error);
      throw error;
    });
};

export function createStudent(studentData) {
  console.log('📝 Creating student:', studentData);
  return axios
    .post("/admin/students", studentData)
    .then((response) => {
      console.log('✅ Student created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error creating student:', error);
      throw error;
    });
}

export function createStudentForInstructor(instructorId, studentData) {
  console.log('📝 Creating student for instructor:', instructorId, studentData);
  return axios
    .post(`/admin/instructors/${instructorId}/students`, studentData)
    .then((response) => {
      console.log('✅ Student created for instructor:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error creating student for instructor:', error);
      throw error;
    });
}

export function fetchStudent(id) {
  console.log('📥 Fetching student:', id);
  // Use instructor endpoint as it includes embedded session and payment data
  // TODO: Update to use admin endpoint when backend includes embedded data
  return axios
    .get(`/instructor/students/${id}`)
    .then((response) => {
      console.log('✅ Student fetched with embedded data:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching student:', error);
      // Fallback to admin endpoint if instructor endpoint fails
      console.log('🔄 Falling back to admin endpoint...');
      return axios
        .get(`/admin/students/${id}`)
        .then((response) => {
          console.log('✅ Student fetched from admin endpoint:', response.data);
          return response.data;
        })
        .catch((adminError) => {
          console.error('❌ Error fetching from admin endpoint:', adminError);
          throw adminError;
        });
    });
}

export function updateStudent(id, studentData) {
  console.log('📤 Updating student:', id, studentData);
  return axios
    .put(`/admin/students/${id}`, studentData)
    .then((response) => {
      console.log('✅ Student updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error updating student:', error);
      throw error;
    });
}

export function generatePDFReport(studentId) {
  console.log('📄 Generating PDF report for student:', studentId);
  return axios
    .get(`/students/${studentId}/generate-report`, {
      responseType: "blob",
    })
    .then((response) => {
      console.log('✅ PDF report generated');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error generating PDF report:', error);
      throw error;
    });
}

export function exportStudents() {
  console.log('📊 Exporting students data');
  return axios
    .get("/admin/students/export", {
      responseType: "blob",
    })
    .then((response) => {
      console.log('✅ Students data exported');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error exporting students:', error);
      throw error;
    });
}

export function fetchAllStudents() {
  console.log('📥 Fetching all students');
  return axios
    .get("/admin/students/all")
    .then((response) => {
      console.log('✅ All students fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching all students:', error);
      throw error;
    });
}

export function searchStudents(query) {
  console.log('🔍 Searching students with query:', query);
  return axios
    .get(`/admin/students/search/${encodeURIComponent(query)}`)
    .then((response) => {
      console.log('✅ Students search completed:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error searching students:', error);
      throw error;
    });
}

export function mergeStudents(sourceId, targetId) {
  console.log('🔄 Merging students:', sourceId, 'into', targetId);
  return axios
    .post(`/admin/students/merge`, {
      source_id: sourceId,
      target_id: targetId,
    })
    .then((response) => {
      console.log('✅ Students merged:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error merging students:', error);
      throw error;
    });
}

export function getBothStudents() {
  console.log('📥 Fetching both active and deleted students');
  return axios
    .get("/admin/students/both")
    .then((response) => {
      console.log('✅ Both students fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching both students:', error);
      throw error;
    });
}

export async function signContract(studentId) {
  try {
    console.log('✍️ Signing contract for student:', studentId);
    const response = await axios.get(
      `/admin/students/${studentId}/sign-contract`
    );
    console.log('✅ Contract signed:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error signing contract:", error);
    throw error;
  }
}

export async function sendContractEmail(studentId) {
  try {
    console.log('📧 Sending contract email to student:', studentId);
    const response = await axios.post(
      `/admin/students/send-contract-email`,
      { student_id: studentId }
    );
    console.log('✅ Contract email sent:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error sending contract email:", error);
    throw error;
  }
}

export function sendStudentScheduleAsIcs(studentId, role = "admin") {
  console.log('📅 Sending schedule to student:', studentId, 'as', role);
  const base = role === "instructor" ? "/instructor" : "/admin";
  return axios
    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
    .then((response) => {
      console.log('✅ Schedule sent:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error sending schedule:', error);
      throw error;
    });
}

// Add new function for calendar students endpoint
export function fetchStudentsForCalendar() {
  console.log('📅 Fetching students for calendar view');
  return axios
    .get("/admin/students/calendar")
    .then((response) => {
      console.log('✅ Calendar students fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching calendar students:', error);
      throw error;
    });
}
