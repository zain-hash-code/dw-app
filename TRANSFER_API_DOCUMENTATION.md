# Transfer System API Documentation

## Overview

The transfer system allows instructors to transfer students to admins or other instructors via a React frontend interface.

## Frontend Flow

1. **Email Button**: Instructor clicks "Transfer" button in assignment email
2. **Redirect**: User is redirected to `{FRONTEND_URL}/transfer/{student_id}`
3. **React Form**: React app displays transfer form with student info and options
4. **API Calls**: React app makes API calls to get data and process transfer

## API Endpoints

### 1. Get Student Details for Transfer

**Endpoint**: `GET /api/student/{student_id}/transfer-data`

**Response**:

```json
{
    "id": 123,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "phone": "123-456-7890",
    "city": "Los Angeles",
    "package": "Behind the Wheel",
    "instructor": {
        "id": 456,
        "name": "Current Instructor",
        "email": "instructor@example.com"
    }
}
```

### 2. Get All Instructors

**Endpoint**: `GET /api/instructors`

**Response**:

```json
[
    {
        "id": 1,
        "name": "Instructor One",
        "email": "instructor1@example.com"
    },
    {
        "id": 2,
        "name": "Instructor Two",
        "email": "instructor2@example.com"
    }
]
```

### 3. Process Transfer

**Endpoint**: `POST /api/student/{student_id}/transfer`

**Request Body**:

```json
{
    "transfer_type": "admin", // or "instructor"
    "instructor_id": 2 // required only if transfer_type is "instructor"
}
```

**Response**:

```json
{
    "success": true,
    "message": "Student transferred to admin successfully"
}
```

## React Component Structure

### Transfer Form Component

```jsx
const TransferForm = ({ studentId }) => {
    const [student, setStudent] = useState(null);
    const [instructors, setInstructors] = useState([]);
    const [transferType, setTransferType] = useState("");
    const [selectedInstructor, setSelectedInstructor] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Load student data
        fetch(`/api/student/${studentId}/transfer-data`)
            .then((res) => res.json())
            .then(setStudent);

        // Load instructors
        fetch("/api/instructors")
            .then((res) => res.json())
            .then(setInstructors);
    }, [studentId]);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setLoading(true);

        const body = { transfer_type: transferType };
        if (transferType === "instructor") {
            body.instructor_id = selectedInstructor;
        }

        try {
            const response = await fetch(`/api/student/${studentId}/transfer`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const result = await response.json();

            if (result.success) {
                // Show success message and redirect
                alert(result.message);
                window.location.href = "/success";
            }
        } catch (error) {
            alert("Error processing transfer");
        } finally {
            setLoading(false);
        }
    };

    if (!student) return <div>Loading...</div>;

    return (
        <div className="transfer-form">
            <h2>Transfer Student</h2>

            {/* Student Info */}
            <div className="student-info">
                <h3>Student Details</h3>
                <p>
                    <strong>Name:</strong> {student.first_name}{" "}
                    {student.last_name}
                </p>
                <p>
                    <strong>Email:</strong> {student.email}
                </p>
                <p>
                    <strong>Phone:</strong> {student.phone}
                </p>
                <p>
                    <strong>City:</strong> {student.city}
                </p>
                <p>
                    <strong>Package:</strong> {student.package}
                </p>
                <p>
                    <strong>Current Instructor:</strong>{" "}
                    {student.instructor?.name || "None"}
                </p>
            </div>

            {/* Transfer Form */}
            <form onSubmit={handleTransfer}>
                <div>
                    <h3>Transfer Options</h3>

                    <label>
                        <input
                            type="radio"
                            name="transferType"
                            value="admin"
                            checked={transferType === "admin"}
                            onChange={(e) => setTransferType(e.target.value)}
                        />
                        Transfer to Admin
                    </label>

                    <label>
                        <input
                            type="radio"
                            name="transferType"
                            value="instructor"
                            checked={transferType === "instructor"}
                            onChange={(e) => setTransferType(e.target.value)}
                        />
                        Transfer to Another Instructor
                    </label>
                </div>

                {transferType === "instructor" && (
                    <div>
                        <h4>Select Instructor</h4>
                        <select
                            value={selectedInstructor}
                            onChange={(e) =>
                                setSelectedInstructor(e.target.value)
                            }
                            required
                        >
                            <option value="">Select an instructor...</option>
                            {instructors.map((instructor) => (
                                <option
                                    key={instructor.id}
                                    value={instructor.id}
                                >
                                    {instructor.name} ({instructor.email})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div>
                    <button type="submit" disabled={loading || !transferType}>
                        {loading ? "Processing..." : "Transfer Student"}
                    </button>
                    <button type="button" onClick={() => window.history.back()}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};
```

## Routing

Add this route to your React Router:

```jsx
<Route path="/transfer/:studentId" component={TransferForm} />
```

## What Happens After Transfer

1. **Transfer to Admin**:

    - Student's `instructor_id` is set to `null`
    - Status reset to `NONE`
    - Admin receives assignment email with buttons
    - Reminder system will notify admin every 30 minutes

2. **Transfer to Instructor**:
    - Student's `instructor_id` updated to new instructor
    - Status reset to `NONE`
    - New instructor receives assignment email with buttons
    - Reminder system will notify new instructor every 30 minutes

## Error Handling

-   Validate that `transfer_type` is either "admin" or "instructor"
-   If transferring to instructor, `instructor_id` is required
-   Handle network errors gracefully
-   Show user-friendly error messages

---

_This API is ready for frontend integration!_
