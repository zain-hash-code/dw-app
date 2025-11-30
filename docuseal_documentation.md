# Contracts API Documentation

This document describes the contract signing flow using DocuSeal integration.

---

## Overview

The contract signing system allows instructors to send contracts to students for electronic signing via DocuSeal. Once signed, the documents are automatically stored in S3.

---

## Complete Flow

```
1. Instructor sends contract → POST /api/v0/instructor/students/send-contract-email
   ↓
2. Student receives email with signing link
   ↓
3. Student opens link and signs the contract
   ↓
4. DocuSeal webhook notifies backend → POST /api/v0/contracts/webhook/
   ↓
5. Backend downloads signed PDF and uploads to S3
   ↓
6. Instructor can view/download signed contract
```

---

## API Endpoints

### 1. Send Contract to Student

**Endpoint:** `POST /api/v0/instructor/students/send-contract-email`

**Description:** Initiates contract signing by creating a DocuSeal submission and sending an email to the signer.

**Authentication:** Required (Instructor JWT)

**Request Body:**
```json
{
  "student_id": "stu_xxxxxxxxxxxxx",
  "signer_email": "parent@example.com",
  "contract_type": "standard",
  "template_id": "optional_template_id"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_id` | string | Yes | The student's hashid |
| `signer_email` | string | Yes | Email of the person who will sign (parent/guardian) |
| `contract_type` | string | No | Type of contract (default: "standard") |
| `template_id` | string | No | Specific template ID (uses default if not provided) |

**Success Response (200):**
```json
{
  "message": "Contract sent successfully via DocuSeal.",
  "contract_id": "ctrd_xxxxxxxxxxxxx",
  "submission_id": "sub_xxxxxxxxxxxxx",
  "signing_url": "https://contracts.drivewisedrivingschool.com/s/abc123"
}
```

**Error Responses:**
- `400` - No template configured
- `404` - Student not found
- `502` - DocuSeal API error

---

### 2. List Contracts

**Endpoint:** `GET /api/v0/instructor/contracts`

**Description:** Lists all contracts for the instructor's students.

**Authentication:** Required (Instructor JWT)

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `student` | string | Filter by student ID |
| `contract_type` | string | Filter by contract type |
| `search` | string | Search by student name or email |
| `ordering` | string | Sort by field (e.g., `-signed_at`, `created`) |

**Success Response (200):**
```json
{
  "count": 10,
  "next": "...",
  "previous": null,
  "results": [
    {
      "id": "ctrd_xxxxxxxxxxxxx",
      "student": {
        "id": "stu_xxxxxxxxxxxxx",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com"
      },
      "signer_email": "parent@example.com",
      "file_path": "contracts/stu_xxx/signed_contract_20241130.pdf",
      "signed_at": "2024-11-30T10:30:00Z",
      "contract_type": "standard",
      "signing_service": "docuseal",
      "download_url": "https://s3.amazonaws.com/...",
      "created": "2024-11-30T10:00:00Z",
      "modified": "2024-11-30T10:30:00Z"
    }
  ]
}
```

**Contract Status:**
- `signed_at: null` → Contract sent but not yet signed
- `signed_at: "2024-..."` → Contract has been signed
- `file_path: ""` → Signed document not yet available
- `file_path: "contracts/..."` → Document available for download

---

### 3. Download Contract

**Endpoint:** `GET /api/v0/instructor/contracts/{contract_id}/download`

**Description:** Gets a presigned S3 URL to download the signed contract PDF.

**Authentication:** Required (Instructor JWT)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `contract_id` | string | The contract hashid (e.g., `ctrd_xxxxxxxxxxxxx`) |

**Success Response (200):**
```json
{
  "contract_id": "ctrd_xxxxxxxxxxxxx",
  "download_url": "https://drive-well-bucket.s3.amazonaws.com/contracts/...",
  "expires_in_seconds": 1800
}
```

**Error Responses:**
- `404` - Contract not found or file not available yet

---

### 4. Sync Contract (Manual)

**Endpoint:** `GET /api/v0/instructor/contracts/{contract_id}/sync`

**Description:** Manually fetches the signed document from DocuSeal and uploads to S3. Use this if the webhook didn't process correctly.

**Authentication:** Required (Instructor JWT)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `contract_id` | string | The contract hashid |

**Success Response (200):**
```json
{
  "message": "Contract synced and uploaded to S3 successfully.",
  "contract_id": "ctrd_xxxxxxxxxxxxx",
  "file_path": "contracts/stu_xxx/signed_contract_20241130.pdf",
  "download_url": "https://drive-well-bucket.s3.amazonaws.com/..."
}
```

**Error Responses:**
- `400` - Contract not signed yet
- `404` - No submission found
- `502` - DocuSeal API error

---

### 5. Download Student's Latest Contract

**Endpoint:** `GET /api/v0/instructor/students/{student_id}/download-contract`

**Description:** Downloads the most recent signed contract for a specific student.

**Authentication:** Required (Instructor JWT)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `student_id` | string | The student hashid |

**Success Response (200):**
```json
{
  "contract_id": "ctrd_xxxxxxxxxxxxx",
  "download_url": "https://drive-well-bucket.s3.amazonaws.com/...",
  "expires_in_seconds": 1800
}
```

---

## Admin/Management Endpoints

### List Templates

**Endpoint:** `GET /api/v0/contracts/templates/`

**Description:** Lists all available contract templates.

**Authentication:** Required

**Response:**
```json
[
  {
    "id": "tmpl_xxxxxxxxxxxxx",
    "name": "Student Enrollment Contract",
    "docuseal_template_id": 1,
    "description": "Standard enrollment contract",
    "is_active": true,
    "created": "2024-11-30T10:00:00Z"
  }
]
```

---

### Sync Templates from DocuSeal

**Endpoint:** `GET /api/v0/contracts/templates/sync_from_docuseal/`

**Description:** Syncs templates from DocuSeal to the local database.

**Authentication:** Required

**Response:**
```json
{
  "message": "Synced 3 templates",
  "templates": [
    {
      "id": "tmpl_xxxxxxxxxxxxx",
      "name": "Student Enrollment Contract",
      "docuseal_template_id": 1,
      "created": true
    }
  ]
}
```

---

## Frontend Implementation Guide

### Sending a Contract

```javascript
const sendContract = async (studentId, signerEmail) => {
  const response = await fetch('/api/v0/instructor/students/send-contract-email', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      student_id: studentId,
      signer_email: signerEmail,
      contract_type: 'standard',
    }),
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Contract sent successfully
    // data.signing_url can be used to embed the signing form
    console.log('Contract sent:', data.contract_id);
  } else {
    // Handle error
    console.error('Error:', data.error);
  }
};
```

### Listing Contracts

```javascript
const getContracts = async () => {
  const response = await fetch('/api/v0/instructor/contracts', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  const data = await response.json();
  return data.results;
};
```

### Downloading a Contract

```javascript
const downloadContract = async (contractId) => {
  const response = await fetch(`/api/v0/instructor/contracts/${contractId}/download`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Open the download URL in a new tab
    window.open(data.download_url, '_blank');
  } else if (response.status === 404) {
    // Contract not signed yet
    alert('Contract has not been signed yet.');
  }
};
```

### Syncing a Contract (if download fails)

```javascript
const syncContract = async (contractId) => {
  const response = await fetch(`/api/v0/instructor/contracts/${contractId}/sync`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Now download is available
    window.open(data.download_url, '_blank');
  }
};
```

---

## Contract States

| State | `signed_at` | `file_path` | Description |
|-------|-------------|-------------|-------------|
| Pending | `null` | `""` | Contract sent, waiting for signature |
| Signed (processing) | `null` | `""` | Signed but webhook not processed |
| Completed | `2024-...` | `contracts/...` | Fully signed and stored in S3 |

---

## Webhook (Internal)

**Endpoint:** `POST /api/v0/contracts/webhook/`

This endpoint is called by DocuSeal when a contract is signed. It:
1. Downloads the signed PDF from DocuSeal
2. Uploads it to S3
3. Updates the `ContractDocument` record

**Note:** This is configured in DocuSeal admin panel and should not be called by the frontend.

---

## Error Handling

| Status Code | Meaning |
|-------------|---------|
| `200` | Success |
| `400` | Bad request (missing fields, invalid data) |
| `401` | Unauthorized (invalid/expired token) |
| `403` | Forbidden (not an instructor) |
| `404` | Resource not found |
| `500` | Server error |
| `502` | DocuSeal API error |

---

## Notes

1. **Signing URL:** The `signing_url` returned when sending a contract can be used to embed the DocuSeal signing widget in an iframe.

2. **Email:** DocuSeal automatically sends an email to the signer with the signing link.

3. **Webhook Processing:** After signing, DocuSeal sends a webhook. If the webhook fails, use the `/sync` endpoint to manually fetch the document.

4. **Download URL Expiry:** Presigned S3 URLs expire after 30 minutes (1800 seconds).
