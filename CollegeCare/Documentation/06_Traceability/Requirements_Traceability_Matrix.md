::: {custom-style="CoverSmall"}
Software Engineering Course - Academic Project
:::

::: {custom-style="CoverTitle"}
CollegeCare
:::

::: {custom-style="CoverSub"}
College Complaints & Issue Management System
:::

::: {custom-style="CoverDoc"}
Requirements Traceability Matrix
:::

::: {custom-style="CoverSmall"}
Functional requirements traced to use cases, UML diagrams, database entities, UI screens, future modules and test cases
:::

::: {custom-style="CoverSmall"}
Document ID: CC-RTM-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
:::

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

::: {custom-style="TocTitle"}
Table of Contents
:::

```{=openxml}
<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \o "1-2" \h \z \u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Right-click and choose Update Field to build the table of contents.</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```


# 1. Introduction

This matrix maps **every** functional requirement (FR-01 to FR-78) of the SRS to the related use case, UML diagram, database entity, UI screen, future API or application module and test case. The API/module column is an *indicative* plan for the later implementation phase; it is not an implementation and may change after approval. Test case TC-nn tests FR-nn. The matrix is generated from one requirement data set, and the coverage checks in Section 5 were executed on it.

# 2. Functional Requirements Traceability

**Table 2-1 Requirement traceability**

| FR | Requirement | Use case | UML diagram | DB entity | UI screen | Future API / module | Test case |
|-----|--------------|---------|----------------|------------------|-----------|----------------------|-----|
| FR-01 | Login | UC-01 | Use Case, Sequence SD-01, Class, Component | Users, Roles | STU-01, STF-01, ADM-01 | Authentication Component - POST /auth/login | TC-01 |
| FR-02 | Failed login handling | UC-01 | Use Case, Sequence SD-01 | Users, AuditLogs | STU-01, STF-01, ADM-01 | Authentication Component - POST /auth/login | TC-02 |
| FR-03 | Account lockout | UC-01 | Use Case, Sequence SD-01 | Users | STU-01 | Authentication Component - POST /auth/login | TC-03 |
| FR-04 | Logout | UC-01 | Use Case, Sequence SD-01 | Users | STU-02, STF-02, ADM-02 | Authentication Component - POST /auth/logout | TC-04 |
| FR-05 | Session timeout | UC-01 | Use Case, Sequence SD-01 | Users | STU-01 | Authentication Component - session policy | TC-05 |
| FR-06 | Role-based access control | UC-01 | Use Case, Component, Dependency, Class | Users, Roles, Permissions, RolePermissions | STU-01, STF-01, ADM-01 | Audit and Security Component - authorization policy | TC-06 |
| FR-07 | Inactive accounts | UC-01, UC-14 | Use Case, Class | Users | STU-01, ADM-06 | Authentication Component - POST /auth/login | TC-07 |
| FR-08 | Change password | UC-01 | Use Case, Class | Users | SUP-01 | Authentication Component - POST /auth/change-password | TC-08 |
| FR-09 | Submit complaint | UC-02 | Use Case, Sequence SD-02, Activity, Class | Complaints, Categories, ComplaintSubmitters | STU-03 | Complaint Management Component - POST /complaints | TC-09 |
| FR-10 | Submission validation | UC-02 | Use Case, Sequence SD-02, Activity | Complaints | STU-03 | Complaint Management Component - POST /complaints | TC-10 |
| FR-11 | Image attachments | UC-02 | Use Case, Sequence SD-02, Component | Attachments | STU-03, STU-05 | File Management Component - POST /complaints/{id}/attachments | TC-11 |
| FR-12 | Anonymous option | UC-03 | Use Case, Sequence SD-02, Activity | Complaints | STU-03 | Complaint Management Component - POST /complaints (isAnonymous) | TC-12 |
| FR-13 | Complaint number and initial state | UC-02 | Use Case, Sequence SD-02, State, Activity | Complaints, ComplaintHistory | STU-03 | Complaint Management Component - POST /complaints | TC-13 |
| FR-14 | Anonymous identity storage | UC-03, UC-18 | Use Case, Sequence SD-02, Class, ERD | ComplaintSubmitters, Complaints | STU-03, ADM-12 | Audit and Security Component - identity store | TC-14 |
| FR-15 | Image metadata removal | UC-02, UC-03 | Use Case, Sequence SD-02 | Attachments | STU-03 | File Management Component - upload pipeline | TC-15 |
| FR-16 | Complaint immutability for Students | UC-02 | Use Case, State | Complaints | STU-05 | Complaint Management Component - policy | TC-16 |
| FR-17 | List own complaints | UC-04 | Use Case, Class, State | Complaints, ComplaintSubmitters | STU-04, STU-02 | Complaint Management Component - GET /complaints/mine | TC-17 |
| FR-18 | Complaint details (Student) | UC-04 | Use Case, Class | Complaints, Attachments, ComplaintAssignments, ComplaintResolutions | STU-05 | Complaint Management Component - GET /complaints/{id} | TC-18 |
| FR-19 | Complaint history (Student) | UC-04 | Use Case, State, Class | ComplaintHistory | STU-06 | Complaint Management Component - GET /complaints/{id}/history | TC-19 |
| FR-20 | Student isolation | UC-04, UC-06, UC-07 | Use Case, Component | ComplaintSubmitters, Complaints | STU-05 | Complaint Management Component - ownership check | TC-20 |
| FR-21 | Notify Student | UC-05 | Use Case, Sequence SD-03, Sequence SD-04, Sequence SD-06, Component | Notifications, ComplaintHistory | STU-07, STU-02 | Notification Component - event handler | TC-21 |
| FR-22 | Notify Department Staff | UC-13 | Use Case, Sequence SD-03 | Notifications, ComplaintAssignments | STF-02 | Notification Component - event handler | TC-22 |
| FR-23 | Notify Admins | UC-06, UC-16 | Use Case, Sequence SD-05 | Notifications, ReopeningRequests | ADM-02 | Notification Component - event handler | TC-23 |
| FR-24 | Notification center | UC-05 | Use Case, Class | Notifications | STU-07 | Notification Component - GET /notifications | TC-24 |
| FR-25 | Notification privacy | UC-05 | Use Case, Sequence SD-03 | Notifications | STU-07, STF-02 | Notification Component - message templates | TC-25 |
| FR-26 | All complaints list | UC-13 | Use Case, Class | Complaints, ComplaintAssignments | ADM-03 | Complaint Management Component - GET /admin/complaints | TC-26 |
| FR-27 | Complaint details (Admin) | UC-13, UC-16 | Use Case, Class | Complaints, ComplaintHistory, ComplaintAssignments, ProgressNotes, ComplaintResolutions, ReopeningRequests | ADM-04 | Complaint Management Component - GET /admin/complaints/{id} | TC-27 |
| FR-28 | Start review | UC-13 | Use Case, State, Activity | Complaints, ComplaintHistory | ADM-04 | Complaint Management Component - POST /admin/complaints/{id}/review | TC-28 |
| FR-29 | Assign to department | UC-13 | Use Case, Sequence SD-03, State, Activity | ComplaintAssignments, Complaints, ComplaintHistory, Departments | ADM-05 | Complaint Management Component - POST /admin/complaints/{id}/assign | TC-29 |
| FR-30 | Reassign | UC-13 | Use Case, Sequence SD-03, State | ComplaintAssignments, ComplaintHistory | ADM-05 | Complaint Management Component - POST /admin/complaints/{id}/reassign | TC-30 |
| FR-31 | Reject complaint | UC-13 | Use Case, State, Activity | Complaints, ComplaintHistory, Notifications | ADM-04 | Complaint Management Component - POST /admin/complaints/{id}/reject | TC-31 |
| FR-32 | Close complaint | UC-13 | Use Case, State, Activity | Complaints, ComplaintHistory | ADM-04 | Complaint Management Component - POST /admin/complaints/{id}/close | TC-32 |
| FR-33 | Single current assignment | UC-13 | Use Case, ERD, Class | ComplaintAssignments | ADM-05 | Complaint Management Component - integrity rule | TC-33 |
| FR-34 | Assigned complaints list | UC-08 | Use Case, Class, Component | ComplaintAssignments, Complaints, Users | STF-03, STF-02 | Complaint Management Component - GET /staff/complaints | TC-34 |
| FR-35 | Complaint details (Staff) | UC-09 | Use Case, Class, Component | Complaints, ProgressNotes, ComplaintHistory | STF-04 | Complaint Management Component - GET /staff/complaints/{id} | TC-35 |
| FR-36 | Start work | UC-10 | Use Case, Sequence SD-04, State | Complaints, ComplaintHistory | STF-05 | Complaint Management Component - POST /staff/complaints/{id}/status | TC-36 |
| FR-37 | Resolve with mandatory details | UC-10, UC-12 | Use Case, Sequence SD-04, State | Complaints, ComplaintResolutions, ComplaintHistory | STF-05, STF-07 | Complaint Management Component - POST /staff/complaints/{id}/resolve | TC-37 |
| FR-38 | Resolution record | UC-12, UC-04 | Use Case, Class, ERD | ComplaintResolutions | STF-07, STU-05 | Complaint Management Component - resolution store | TC-38 |
| FR-39 | Internal progress notes | UC-11 | Use Case, Class | ProgressNotes | STF-06, STF-04 | Complaint Management Component - POST /staff/complaints/{id}/notes | TC-39 |
| FR-40 | Staff transition limits | UC-10 | Use Case, State | Complaints | STF-05 | Complaint Management Component - transition policy | TC-40 |
| FR-41 | Access removal on reassignment | UC-13, UC-08 | Use Case, Sequence SD-03 | ComplaintAssignments | STF-03 | Complaint Management Component - authorization policy | TC-41 |
| FR-42 | Valid transitions only | UC-10, UC-13, UC-17 | Use Case, State | Complaints | STF-05, ADM-04 | Complaint Management Component - transition guard | TC-42 |
| FR-43 | Status change record | UC-04, UC-10, UC-13 | Use Case, State, Class, ERD | ComplaintHistory | STU-06, ADM-04 | Complaint Management Component - history writer | TC-43 |
| FR-44 | Transition authorization | UC-10, UC-13, UC-17 | Use Case, State | Complaints, Roles | STF-05, ADM-04 | Complaint Management Component - transition guard | TC-44 |
| FR-45 | Two kinds of rejection | UC-13, UC-17 | Use Case, State, Sequence SD-06 | ComplaintHistory, ReopeningRequests | ADM-04, ADM-09 | Complaint Management Component - decision handlers | TC-45 |
| FR-46 | Reopening eligibility | UC-06 | Use Case, Sequence SD-05, State | Complaints, ReopeningRequests, ComplaintResolutions | STU-05, STU-08 | Complaint Management Component - POST /complaints/{id}/reopening | TC-46 |
| FR-47 | Reopening reason | UC-06 | Use Case, Sequence SD-05 | ReopeningRequests | STU-08 | Complaint Management Component - POST /complaints/{id}/reopening | TC-47 |
| FR-48 | Create pending request | UC-06 | Use Case, Sequence SD-05, State | ReopeningRequests, Complaints, ComplaintHistory | STU-08 | Complaint Management Component - POST /complaints/{id}/reopening | TC-48 |
| FR-49 | One pending request | UC-06 | Use Case, Sequence SD-05, ERD | ReopeningRequests | STU-08 | Complaint Management Component - integrity rule | TC-49 |
| FR-50 | Review requests | UC-16 | Use Case, Sequence SD-06 | ReopeningRequests, Complaints, ComplaintResolutions | ADM-09, ADM-02 | Complaint Management Component - GET /admin/reopening | TC-50 |
| FR-51 | Approve reopening | UC-17 | Use Case, Sequence SD-06, State | ReopeningRequests, Complaints, ComplaintHistory, Notifications | ADM-09 | Complaint Management Component - POST /admin/reopening/{id}/approve | TC-51 |
| FR-52 | Reject reopening | UC-17 | Use Case, Sequence SD-06, State | ReopeningRequests, Complaints, ComplaintHistory, Notifications | ADM-09 | Complaint Management Component - POST /admin/reopening/{id}/reject | TC-52 |
| FR-53 | No double decision | UC-17 | Use Case, Sequence SD-06 | ReopeningRequests | ADM-09 | Complaint Management Component - decision guard | TC-53 |
| FR-54 | Reopening history and repetition | UC-06, UC-17 | Use Case, ERD, State | ReopeningRequests | STU-05, ADM-04 | Complaint Management Component - reopening store | TC-54 |
| FR-55 | Submit feedback | UC-07 | Use Case, Sequence SD-07 | Feedback, ComplaintResolutions | STU-09 | Complaint Management Component - POST /complaints/{id}/feedback | TC-55 |
| FR-56 | One feedback per resolution | UC-07 | Use Case, Sequence SD-07, ERD | Feedback | STU-09 | Complaint Management Component - integrity rule | TC-56 |
| FR-57 | Feedback by submitter only | UC-07 | Use Case, Sequence SD-07 | Feedback, ComplaintSubmitters | STU-09 | Complaint Management Component - ownership check | TC-57 |
| FR-58 | Review feedback | UC-19 | Use Case, Class | Feedback, ComplaintResolutions, ComplaintAssignments | ADM-11 | Reporting Component - GET /admin/feedback | TC-58 |
| FR-59 | Create user | UC-14 | Use Case, Class | Users, Roles, Departments | ADM-06 | User Management Component - POST /admin/users | TC-59 |
| FR-60 | Edit user | UC-14 | Use Case, Class | Users | ADM-06 | User Management Component - PUT /admin/users/{id} | TC-60 |
| FR-61 | Deactivate and reactivate user | UC-14 | Use Case, Class | Users | ADM-06 | User Management Component - PATCH /admin/users/{id}/status | TC-61 |
| FR-62 | Reset password | UC-14 | Use Case, Class | Users | ADM-06 | User Management Component - POST /admin/users/{id}/reset-password | TC-62 |
| FR-63 | Manage departments | UC-15 | Use Case, Class | Departments, ComplaintAssignments | ADM-07 | Department Management Component - /admin/departments | TC-63 |
| FR-64 | Manage categories | UC-15 | Use Case, Class | Categories, Departments | ADM-08 | Department Management Component - /admin/categories | TC-64 |
| FR-65 | Manage identity-access permission | UC-14, UC-18 | Use Case, Class, ERD | Permissions, UserPermissions, AuditLogs | ADM-06 | Audit and Security Component - /admin/users/{id}/permissions | TC-65 |
| FR-66 | Role and department consistency | UC-14 | Use Case, Class, ERD | Users, Departments | ADM-06 | User Management Component - validation | TC-66 |
| FR-67 | Reveal anonymous identity | UC-18 | Use Case, Sequence SD-02, Class | ComplaintSubmitters, Users, AuditLogs, Permissions, UserPermissions | ADM-12 | Audit and Security Component - POST /admin/complaints/{id}/identity | TC-67 |
| FR-68 | Audit every identity attempt | UC-18 | Use Case, Class, ERD | AuditLogs | ADM-12 | Audit and Security Component - audit writer | TC-68 |
| FR-69 | Deny without permission | UC-18 | Use Case, Class | AuditLogs, UserPermissions | ADM-12 | Audit and Security Component - authorization policy | TC-69 |
| FR-70 | Identity exclusion | UC-03, UC-09, UC-19 | Use Case, Class, ERD | ComplaintSubmitters, ComplaintHistory, Feedback, Notifications | STF-04, ADM-04, ADM-10, ADM-11 | Audit and Security Component - data access layer | TC-70 |
| FR-71 | Audit log protection | UC-18 | Use Case, ERD | AuditLogs | ADM-12 | Audit and Security Component - audit store | TC-71 |
| FR-72 | Complaint count reports | UC-19 | Use Case, Class | Complaints, ComplaintAssignments, Categories | ADM-10 | Reporting Component - GET /admin/reports/summary | TC-72 |
| FR-73 | Performance reports | UC-19 | Use Case, Class | Complaints, ComplaintResolutions, ReopeningRequests, Feedback | ADM-10 | Reporting Component - GET /admin/reports/performance | TC-73 |
| FR-74 | Report export | UC-19 | Use Case, Class | Complaints | ADM-10 | Reporting Component - GET /admin/reports/export | TC-74 |
| FR-75 | Aggregated report data | UC-19 | Use Case, Class | Complaints, ComplaintSubmitters | ADM-10 | Reporting Component - report queries | TC-75 |
| FR-76 | Role dashboards | UC-04, UC-08, UC-19 | Use Case, Class | Complaints, ReopeningRequests, Notifications | STU-02, STF-02, ADM-02 | Complaint Management Component - GET /dashboard | TC-76 |
| FR-77 | Arabic and English | UC-01 | Use Case, Class | Users | STU-01, STU-02, STF-02, ADM-02 | Presentation Layer - localization | TC-77 |
| FR-78 | Responsive interface | UC-01 | Use Case, Class | - | STU-03, STU-04, ADM-03 | Presentation Layer - layout | TC-78 |


# 3. Test Cases

**Table 3-1 Test cases (one per functional requirement)**

| Test case | Requirement | Objective and expected result |
|--------|--------|-------------------------------------------------------------------------------------|
| TC-01 | FR-01 | Valid credentials for each role open the correct dashboard; role is derived from the account, not from user input. |
| TC-02 | FR-02 | Wrong ID and wrong password return an identical message; counter and audit record are created. |
| TC-03 | FR-03 | Attempt 6 with a correct password during the lock period is refused; login succeeds after the period ends. |
| TC-04 | FR-04 | After logout, replaying the previous session identifier returns an unauthenticated error. |
| TC-05 | FR-05 | A session idle for longer than the limit is rejected on the next request. |
| TC-06 | FR-06 | A Student calling a Staff or Admin operation, and a Staff member calling an Admin operation, are refused. |
| TC-07 | FR-07 | A deactivated user cannot log in; reactivation restores access. |
| TC-08 | FR-08 | Weak or incorrect passwords are refused; a reset account is redirected to change its password before using the system. |
| TC-09 | FR-09 | A complaint with valid data is stored and appears in the Student's list. |
| TC-10 | FR-10 | Each missing or over-length field is reported; the database contains no new record. |
| TC-11 | FR-11 | JPG/JPEG/PNG up to 5 MB are accepted; a GIF, a PDF, a renamed .exe, a 5.1 MB image and a 6th image are refused. |
| TC-12 | FR-12 | The option is visible, off by default and stored in the complaint. |
| TC-13 | FR-13 | The confirmation shows a unique number; status is Submitted; one history record exists. |
| TC-14 | FR-14 | No staff-facing response or table for an anonymous complaint contains any submitter identifier. |
| TC-15 | FR-15 | A test image with GPS metadata has none after storage. |
| TC-16 | FR-16 | No edit or delete operation exists for a Student; direct calls are refused. |
| TC-17 | FR-17 | Only the Student's own complaints are listed; the status filter works. |
| TC-18 | FR-18 | All listed items appear; an internal note added by Staff is absent. |
| TC-19 | FR-19 | Entries are chronological and complete; no user name of Staff appears; internal notes are absent. |
| TC-20 | FR-20 | Student A requesting Student B's complaint, history or attachment receives access-denied. |
| TC-21 | FR-21 | Each status change produces exactly one notification for the Student. |
| TC-22 | FR-22 | All active Staff of the receiving department are notified; other departments are not. |
| TC-23 | FR-23 | Every active Admin receives one notification per request. |
| TC-24 | FR-24 | Unread count decreases when notifications are read; links open the correct complaint. |
| TC-25 | FR-25 | Notifications generated for anonymous complaints and for internal notes contain no identity or note text. |
| TC-26 | FR-26 | Each filter and the search return the expected subset. |
| TC-27 | FR-27 | All sections appear; the submitter of an anonymous complaint is not shown. |
| TC-28 | FR-28 | Status becomes Under Review and one history record is written. |
| TC-29 | FR-29 | Assignment record, status Assigned, history record and notifications exist; an inactive department is refused. |
| TC-30 | FR-30 | Reassignment without reason or to the same department is refused; previous assignment is kept and marked not current. |
| TC-31 | FR-31 | Rejection without reason is refused; a rejected complaint accepts no further transition. |
| TC-32 | FR-32 | Status becomes Closed; closing a complaint in any other status is refused. |
| TC-33 | FR-33 | After several reassignments exactly one assignment is flagged current. |
| TC-34 | FR-34 | Only complaints of the Staff member's department are returned. |
| TC-35 | FR-35 | The staff response for an anonymous complaint has no submitter field and no submitter value anywhere in the payload. |
| TC-36 | FR-36 | Status becomes In Progress and one history record is written. |
| TC-37 | FR-37 | An empty or 9-character summary is refused; a valid summary changes the status. |
| TC-38 | FR-38 | After a reopening and a second resolution two resolution records exist with numbers 1 and 2. |
| TC-39 | FR-39 | The note appears for Staff and Admin and is absent from every Student-facing response; edit and delete are not available. |
| TC-40 | FR-40 | Staff attempts to close, reject, reopen or skip a status are refused. |
| TC-41 | FR-41 | After reassignment the former department's list and direct links no longer return the complaint. |
| TC-42 | FR-42 | A matrix test of all 8x8 status pairs accepts exactly the defined transitions. |
| TC-43 | FR-43 | Each transition creates one record with all five items; no update or delete operation is available. |
| TC-44 | FR-44 | A Student cannot resolve, a Staff member cannot assign, an Admin cannot start work. |
| TC-45 | FR-45 | Rejecting a reopening request never sets status Rejected; rejecting a complaint creates no reopening record. |
| TC-46 | FR-46 | Requests on Submitted, In Progress, Rejected, another Student's, or out-of-window complaints are refused. |
| TC-47 | FR-47 | A reason of 9 characters or none is refused. |
| TC-48 | FR-48 | Request is Pending, status is Reopening Requested, history record exists. |
| TC-49 | FR-49 | Two simultaneous requests produce one Pending record and one refusal. |
| TC-50 | FR-50 | Pending requests are listed with all context items. |
| TC-51 | FR-51 | Request Approved; status Under Review; Student notified. |
| TC-52 | FR-52 | Rejection without reason refused; status is Closed after rejection from either origin. |
| TC-53 | FR-53 | A second approve or reject on the same request returns an error and changes nothing. |
| TC-54 | FR-54 | A complaint can accumulate several decided requests; all remain visible to Admins. |
| TC-55 | FR-55 | Rating 0 and 6 are refused; rating 1-5 with or without comment is accepted. |
| TC-56 | FR-56 | A second feedback for the same resolution is refused; after a reopening and a new resolution a new feedback is allowed. |
| TC-57 | FR-57 | Another Student's feedback attempt is refused. |
| TC-58 | FR-58 | Filters work; no Student identifier appears in the payload or the screen. |
| TC-59 | FR-59 | A duplicate login ID is refused; a Staff user without department is refused. |
| TC-60 | FR-60 | Edits are saved; a role change on a user with history is refused. |
| TC-61 | FR-61 | Deactivation blocks login; the last Admin cannot be deactivated. |
| TC-62 | FR-62 | The user must change the password on next login; the temporary value is not stored in plain text. |
| TC-63 | FR-63 | Deactivation is refused while open complaints exist. |
| TC-64 | FR-64 | An inactive category is absent from STU-03 and present on old complaints. |
| TC-65 | FR-65 | A new Admin has no identity permission; grant and revoke work only for MANAGE_PERMISSIONS holders and are logged. |
| TC-66 | FR-66 | Violations are refused on create and edit. |
| TC-67 | FR-67 | A permitted Admin with justification sees the identity; without justification the request is refused. |
| TC-68 | FR-68 | Granted and denied attempts each produce one record with all items. |
| TC-69 | FR-69 | Staff, Student and unauthorized Admin calls return access-denied without data and create a Denied audit record. |
| TC-70 | FR-70 | Search of all staff-facing payloads for the submitter's ID and name finds nothing. |
| TC-71 | FR-71 | No endpoint modifies audit records; direct attempts are refused. |
| TC-72 | FR-72 | Counts equal the known test data for the range. |
| TC-73 | FR-73 | Metrics equal manual calculation on test data. |
| TC-74 | FR-74 | The CSV opens correctly (UTF-8, Arabic names intact) and matches the on-screen report. |
| TC-75 | FR-75 | Inspection of a report and export finds no identifiers or free text. |
| TC-76 | FR-76 | Dashboard numbers equal the underlying lists. |
| TC-77 | FR-77 | Every screen is displayed in both languages with the correct direction. |
| TC-78 | FR-78 | Each screen is checked at 360, 768 and 1280 px width. |


## 3.1 Security tests

**Table 3-2 Security tests (from the project brief; to be executed after implementation)**

| Test | Security test | Requirements covered |
|--------|----------------------------------------------------------|---------------------------------|
| ST-01 | Student A cannot access Student B's complaints | FR-20, FR-06 |
| ST-02 | Staff cannot access complaints outside their department | FR-34, FR-41, FR-06 |
| ST-03 | Staff cannot access anonymous identities | FR-35, FR-69, FR-70 |
| ST-04 | Anonymous identities are excluded from staff API responses | FR-14, FR-35, FR-70 |
| ST-05 | Unauthorized Admin cannot access anonymous identities | FR-69, FR-65 |
| ST-06 | Authorized identity access is logged | FR-67, FR-68 |
| ST-07 | Unauthorized status transitions are rejected | FR-42, FR-44, FR-40 |
| ST-08 | Reopening requests cannot be decided twice | FR-53, FR-49 |
| ST-09 | Students cannot reopen ineligible complaints | FR-46 |
| ST-10 | Complaint history cannot be modified by unauthorized users | FR-43, FR-71 |


# 4. Business Rule Coverage

**Table 4-1 Business rule coverage**

| BR | Rule (short) | Use cases | Functional requirements |
|-------|-------------------------------------------------|--------------------|-------------------------|
| BR-01 | Student authentication uses University ID and password. | UC-01, UC-14 | - |
| BR-02 | Anonymous complaint submission is supported. | UC-03 | - |
| BR-03 | The identity of an anonymous submitter is retained securely, not deleted. | UC-03, UC-18 | - |
| BR-04 | Department Staff may never access the identity of an anonymous submitter. | UC-03, UC-08, UC-09, UC-18, UC-19 | - |
| BR-05 | Only an Admin who holds the dedicated permission VIEW_ANONYMOUS_IDENTITY may view an anonymous submitter's ide... | UC-03, UC-14, UC-18 | - |
| BR-06 | Every attempt to access an anonymous identity (granted or denied) is recorded in the audit log. | UC-14, UC-18 | - |
| BR-07 | Staff progress notes are internal and never visible to Students. | UC-04, UC-05, UC-09, UC-11 | - |
| BR-08 | Student feedback consists of 1-5 stars and an optional comment. | UC-07, UC-19 | - |
| BR-09 | Allowed image formats are JPG, JPEG and PNG. | UC-02 | - |
| BR-10 | The maximum image size is 5 MB per image. | UC-02 | - |
| BR-11 | A reopening request is submitted by the Student. | UC-06 | - |
| BR-12 | A reopening request is decided (approved or rejected) by an Admin. | UC-16, UC-17 | - |
| BR-13 | An approved reopening returns the complaint to Under Review. | UC-17 | - |
| BR-14 | A rejected reopening leaves the complaint Closed. | UC-17 | - |
| BR-15 | A reason is required when rejecting a reopening request. | UC-17 | - |
| BR-16 | Reopening history is preserved. | UC-06, UC-16, UC-17 | - |
| BR-17 | Multiple reopening requests are allowed, each after the previous one has been decided. | UC-06 | - |
| BR-18 | A complaint may have at most one pending reopening request. | UC-06 | - |
| BR-19 | Resolution details are mandatory before a complaint can be marked Resolved. | UC-10, UC-12 | - |
| BR-20 | Arbitrary status transitions are not allowed; only the transitions of Table 17-2 are valid. | UC-01, UC-10, UC-13 | - |
| BR-21 | A Student can access only their own complaints. | UC-02, UC-04, UC-06, UC-07 | - |
| BR-22 | Department Staff can access only complaints currently assigned to their department. | UC-08, UC-09, UC-10, UC-11 | - |
| BR-23 | Every status change records previous status, new status, responsible user, timestamp and reason or details. | UC-04, UC-05, UC-10, UC-12, UC-13 | - |
| BR-24 | Rejection of a complaint (status Rejected) and rejection of a reopening request (complaint stays Closed) are d... | UC-13, UC-17 | - |
| BR-25 | The system covers only college maintenance, facilities and student services. | UC-02, UC-15 | - |
| BR-26 | A complaint is eligible for a reopening request when its status is Resolved or Closed, it has no pending reque... | UC-06 | - |
| BR-27 | A complaint has exactly one current department assignment once it has left Under Review for the first time. | UC-13 | - |

