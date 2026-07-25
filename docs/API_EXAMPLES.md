# API Examples

Examples use `https://api.example.test/api/v1`. IDs are illustrative UUIDs. All protected requests
send `Authorization: Bearer <token>` and `Accept: application/json`.

## List clients

```http
GET /api/v1/clients?status=active&q=morgan&page=1&page_size=25&sort=display_name HTTP/1.1
```

```json
{
  "success": true,
  "data": [{
    "id": "317255cb-2883-4b24-a89b-c11f6e38f1d5",
    "client_code": "DEMO-001",
    "client_type": "individual",
    "display_name": "Taylor Morgan",
    "status": "active",
    "primary_contact": null,
    "open_return_count": 1,
    "updated_at": "2026-07-24T18:30:00Z"
  }],
  "meta": {
    "request_id": "c6a42166-d303-4db2-8c1b-a7c42eaf7236",
    "api_version": "v1",
    "pagination": {"page": 1, "page_size": 25, "total": 1, "next": null, "previous": null}
  },
  "errors": []
}
```

## Create and update a client

```http
POST /api/v1/clients HTTP/1.1
Idempotency-Key: create-demo-002
Content-Type: application/json

{"client_code":"DEMO-002","client_type":"organization","display_name":"Northstar LLC","legal_name":"Northstar Consulting LLC"}
```

```json
{
  "success": true,
  "data": {
    "id": "dcc02478-685c-4232-99be-8019112a7059",
    "client_code": "DEMO-002",
    "client_type": "organization",
    "display_name": "Northstar LLC",
    "legal_name": "Northstar Consulting LLC",
    "status": "active",
    "created_at": "2026-07-24T18:32:00Z",
    "updated_at": "2026-07-24T18:32:00Z"
  },
  "meta": {"request_id": "8293e03d-5bf5-415e-b05e-f75d36c9b132", "api_version": "v1"},
  "errors": []
}
```

```http
PATCH /api/v1/clients/dcc02478-685c-4232-99be-8019112a7059 HTTP/1.1
If-Match: "client-4"
Content-Type: application/json

{"display_name":"Northstar Advisory"}
```

Delete is a recoverable soft delete:

```http
DELETE /api/v1/clients/dcc02478-685c-4232-99be-8019112a7059 HTTP/1.1
If-Match: "client-5"
```

```http
HTTP/1.1 204 No Content
```

## Return detail

```http
GET /api/v1/returns/a138f066-d3f0-4898-8072-985553eb4650 HTTP/1.1
```

```json
{
  "success": true,
  "data": {
    "id": "a138f066-d3f0-4898-8072-985553eb4650",
    "client": {"id": "317255cb-2883-4b24-a89b-c11f6e38f1d5", "display_name": "Taylor Morgan"},
    "tax_year": 2025,
    "return_type": "individual",
    "filing_jurisdiction": "US-FED",
    "amendment_sequence": 0,
    "current_status": "ready_for_review",
    "priority": "normal",
    "progress_percentage": 72,
    "blocking_reason": null,
    "next_action": "Reviewer validates extracted income.",
    "assignments": [],
    "workflow_steps": [],
    "updated_at": "2026-07-24T18:40:00Z"
  },
  "meta": {"request_id": "8172c667-14cf-4080-99f0-d3c514710758", "api_version": "v1"},
  "errors": []
}
```

## Document upload lifecycle

First create the logical document:

```http
POST /api/v1/documents HTTP/1.1
Idempotency-Key: logical-w2-2025
Content-Type: application/json

{"client_id":"317255cb-2883-4b24-a89b-c11f6e38f1d5","primary_return_id":"a138f066-d3f0-4898-8072-985553eb4650","display_name":"2025 W-2","document_type":"w_2","tax_year":2025,"upload_source":"portal"}
```

Then request an immutable version upload:

```http
POST /api/v1/documents/7eb642f0-78de-47a9-b2e7-d47a5de4ebd7/upload HTTP/1.1
Idempotency-Key: w2-version-1
Content-Type: application/json

{"filename":"w2.pdf","mime_type":"application/pdf","file_size_bytes":184302,"checksum_sha256":"0d71f2d85c6f4ee9e9122d43f84dca29e42475834b5fe9b8b1348606103a671d"}
```

```json
{
  "success": true,
  "data": {
    "version_id": "c82a7c77-5c62-459f-a610-16e6fb5d245a",
    "version_number": 1,
    "upload_url": "https://private-storage.example/signed-upload",
    "upload_method": "PUT",
    "upload_headers": {"Content-Type": "application/pdf"},
    "expires_at": "2026-07-24T18:55:00Z"
  },
  "meta": {"request_id": "13a681bd-8d2a-473c-866e-9dd368772b68", "api_version": "v1"},
  "errors": []
}
```

After object transfer, call
`POST /documents/{document_id}/versions/{version_id}/complete` with the checksum and size. Completion
is idempotent, makes the version current, and queues simulated processing.

## Review an AI recommendation

```http
POST /api/v1/ai/recommendations/f11eb19b-a783-4264-bf58-efeb92090fd4/accept HTTP/1.1
Idempotency-Key: accept-f11eb19b-v1
If-Match: "recommendation-2"
Content-Type: application/json

{"reviewer_note":"Evidence agrees with the source document."}
```

```json
{
  "success": true,
  "data": {
    "id": "f11eb19b-a783-4264-bf58-efeb92090fd4",
    "status": "accepted",
    "original": {
      "title": "Review retirement contribution",
      "summary": "Confirm whether the contribution is deductible.",
      "confidence_score": "0.8700"
    },
    "latest_review_action": {
      "action": "accepted",
      "reviewer_id": "97db1f21-3bb7-48fd-a8db-43dfa8c94d7c",
      "reviewer_note": "Evidence agrees with the source document.",
      "created_at": "2026-07-24T18:45:00Z"
    }
  },
  "meta": {"request_id": "cabaaae5-1716-40dc-acd7-c53412980316", "api_version": "v1"},
  "errors": []
}
```

Reject uses the same shape but requires a nonblank `reviewer_note`:

```http
POST /api/v1/ai/recommendations/f11eb19b-a783-4264-bf58-efeb92090fd4/reject HTTP/1.1
Content-Type: application/json

{"reviewer_note":"The cited page does not support this conclusion."}
```

## Task creation and update

```http
POST /api/v1/tasks HTTP/1.1
Content-Type: application/json

{"return_id":"a138f066-d3f0-4898-8072-985553eb4650","title":"Validate W-2 wages","task_type":"document_review","priority":"high","assignee_id":"97db1f21-3bb7-48fd-a8db-43dfa8c94d7c","due_at":"2026-07-28T17:00:00Z","is_blocking":true,"blocking_reason":"Return cannot enter CPA review until complete."}
```

```http
PATCH /api/v1/tasks/7fb08614-7fbf-4282-97e0-469188ca114c HTTP/1.1
If-Match: "task-1"
Content-Type: application/json

{"status":"completed","completed_at":"2026-07-25T16:20:00Z"}
```

## Dashboard and global search

```http
GET /api/v1/dashboard?tax_year=2025 HTTP/1.1
```

Dashboard data includes `summary`, `return_pipeline`, `my_tasks`, `upcoming_deadlines`,
`ai_review_queue`, and `recent_activity`. Counts are role-filtered and tenant-scoped.

```http
GET /api/v1/search?q=morgan&types=clients,returns,documents,tasks,messages,recommendations&page=1&page_size=20 HTTP/1.1
```

```json
{
  "success": true,
  "data": [{
    "type": "client",
    "id": "317255cb-2883-4b24-a89b-c11f6e38f1d5",
    "title": "Taylor Morgan",
    "subtitle": "DEMO-001",
    "matched_text": "Taylor Morgan",
    "score": "0.9231",
    "url": "/clients/317255cb-2883-4b24-a89b-c11f6e38f1d5"
  }],
  "meta": {
    "request_id": "56643442-a973-4621-81e1-24f78b5650b9",
    "api_version": "v1",
    "pagination": {"page": 1, "page_size": 20, "total": 1, "next": null, "previous": null}
  },
  "errors": []
}
```

## Validation error

```json
{
  "success": false,
  "data": null,
  "meta": {"request_id": "830c9131-f731-4d89-9821-45b9f0e95cd2", "api_version": "v1"},
  "errors": [{
    "code": "validation_error",
    "message": "tax_year must be between 1900 and 2100.",
    "field": "/tax_year",
    "location": "body",
    "details": {"minimum": 1900, "maximum": 2100}
  }]
}
```
