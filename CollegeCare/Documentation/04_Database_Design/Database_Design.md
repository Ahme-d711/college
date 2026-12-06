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
Database Design
:::

::: {custom-style="CoverSmall"}
Conceptual and Logical Model: ERD and Data Dictionary (design only - no SQL, no migrations)
:::

::: {custom-style="CoverSmall"}
Document ID: CC-DB-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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

This document is the conceptual and logical database design of CollegeCare. It is **design only**: it contains no SQL, no migrations, no ORM code and no database files. Data types are logical (UUID, VARCHAR, TEXT, BOOLEAN, INTEGER, SMALLINT, TIMESTAMP in UTC) and will be mapped to the chosen database after approval.

The model has 18 entities: the 14 entities of the brief plus RolePermissions and UserPermissions (needed for the dedicated identity permission), ComplaintSubmitters (isolated identity link) and ComplaintResolutions (one record per resolution, assumption A-19). It matches the Class Diagram and the SRS.

# 2. Entity-Relationship Diagram

![Figure 2-1 CollegeCare ERD (crow's foot notation)](ERD/ERD.png){width=100%}

Editable source: ERD/ERD.mmd (Mermaid erDiagram).

# 3. Relationships and Cardinality

**Table 3-1 Relationships (cardinality is parent : child)**

| Parent | Child | Cardinality | Foreign key | Meaning |
|-----------------|-----------------|-----------|------------------------|-------------------------------|
| Roles | Users | 1 : 0..* | Users.role_id | A user has exactly one role |
| Roles / Permissions | RolePermissions | 1 : 0..* each | role_id, permission_id | Roles and permissions are many-to-many (non-dedicated permissions only) |
| Users / Permissions | UserPermissions | 1 : 0..* each | user_id, permission_id | Individual grants of dedicated permissions to Admins |
| Departments | Users | 0..1 : 0..* | Users.department_id | A Staff member belongs to one department (A-03) |
| Departments | Categories | 0..1 : 0..* | Categories.default_department_id | Optional default department of a category |
| Categories | Complaints | 1 : 0..* | Complaints.category_id | Each complaint has one category |
| Complaints | ComplaintSubmitters | 1 : 1 | ComplaintSubmitters.complaint_id | Every complaint has exactly one restricted submitter link |
| Users (Student) | ComplaintSubmitters | 1 : 0..* | ComplaintSubmitters.student_id | A Student submits many complaints |
| Complaints | Attachments | 1 : 0..5 | Attachments.complaint_id | Up to 5 images |
| Complaints | ComplaintHistory | 1 : 1..* | ComplaintHistory.complaint_id | At least the first record exists |
| Users | ComplaintHistory | 0..1 : 0..* | ComplaintHistory.changed_by | Responsible user |
| Complaints | ComplaintAssignments | 1 : 0..* | ComplaintAssignments.complaint_id | Assignment history; one current |
| Departments | ComplaintAssignments | 1 : 0..* | ComplaintAssignments.department_id | Receiving department |
| Users (Admin) | ComplaintAssignments | 1 : 0..* | ComplaintAssignments.assigned_by | Assigning Admin |
| Complaints | ProgressNotes | 1 : 0..* | ProgressNotes.complaint_id | Internal notes |
| Users (Staff) | ProgressNotes | 1 : 0..* | ProgressNotes.author_id | Author |
| Complaints | ComplaintResolutions | 1 : 0..* | ComplaintResolutions.complaint_id | One per resolution cycle |
| Users (Staff) | ComplaintResolutions | 1 : 0..* | ComplaintResolutions.resolved_by | Resolving Staff |
| ComplaintResolutions | Feedback | 1 : 0..1 | Feedback.resolution_id | At most one feedback per resolution |
| Complaints | ReopeningRequests | 1 : 0..* | ReopeningRequests.complaint_id | Repeated requests; at most one PENDING |
| Users (Student) | ReopeningRequests | 1 : 0..* | ReopeningRequests.requested_by | Requesting Student |
| Users (Admin) | ReopeningRequests | 0..1 : 0..* | ReopeningRequests.decided_by | Deciding Admin |
| Users | Notifications | 1 : 0..* | Notifications.user_id | Recipient |
| Complaints | Notifications | 0..1 : 0..* | Notifications.complaint_id | Related complaint |
| Users | AuditLogs | 0..1 : 0..* | AuditLogs.actor_user_id | Actor |
| Complaints | AuditLogs | 0..1 : 0..* | AuditLogs.complaint_id | Target |


# 4. Protection of Anonymous Identities

1. **Complaints has no submitter column.** The only link to the Student is ComplaintSubmitters, a 1:1 restricted entity created for every complaint (so that anonymous and named complaints look the same structurally).
2. **Access path rule.** Only two code paths may read ComplaintSubmitters: (a) Student-side queries 'complaints of the logged-in Student', and (b) the audited identity-reveal operation (UC-18). All staff-facing queries use a logical view StaffComplaintView = Complaints + Categories + Attachments + current ComplaintAssignments + ProgressNotes, which does not include ComplaintSubmitters. For a *non-anonymous* complaint the application may additionally look up the submitter's name for Staff (A-15) in a separate, explicit step that is skipped when is_anonymous = true.
3. **No identity in other entities.** Feedback has no Student reference (it is reached through the resolution, then the complaint). Attachments do not store original file names; image metadata is stripped. Notifications and AuditLogs never contain the submitter of an anonymous complaint, except the audit record of the identity access itself, which stores the actor and the complaint, not the revealed identity.
4. **History masking.** ComplaintHistory.changed_by may be the Student (first record, reopening request). Staff-facing and non-permitted Admin-facing views display such entries as 'Anonymous' when the complaint is anonymous.
5. **Permission.** VIEW_ANONYMOUS_IDENTITY is a dedicated permission (is_dedicated = true). It cannot be attached to a role (constraint on RolePermissions) and is granted only through UserPermissions by an Admin with MANAGE_PERMISSIONS (FR-65).
6. **Audit.** Every attempt writes an AuditLogs record (outcome SUCCESS or DENIED). AuditLogs is append-only.
7. **Encryption at rest.** ComplaintSubmitters.student_id is encrypted at rest (NFR-07).

# 5. Model Support for Required Capabilities

**Table 5-1 Required capabilities**

| Capability | How the model supports it | Requirements |
|------------------------|--------------------------------------------------------|--------------------|
| Complaint tracking | Complaints.status + ComplaintSubmitters (Student's own list) + ComplaintHistory | FR-17 to FR-19 |
| Complaint history | ComplaintHistory (append-only: previous, new, user, time, details) | FR-43, BR-23 |
| Department assignments | ComplaintAssignments with is_current (unique per complaint) keeps all assignments | FR-29, FR-30, FR-33 |
| Repeated reopening requests | ReopeningRequests: many per complaint, all kept; ComplaintResolutions: one per cycle | FR-54, BR-16, BR-17 |
| One pending request per complaint | Unique constraint on ReopeningRequests.complaint_id where status = PENDING | FR-49, BR-18 |
| Permission-controlled identity access | Permissions.is_dedicated + UserPermissions + ComplaintSubmitters | FR-65, FR-67, FR-69 |
| Audit logging | AuditLogs (append-only) | FR-68, FR-71 |
| Student feedback | Feedback 1:0..1 per ComplaintResolutions, rating 1-5 | FR-55, FR-56 |
| Staff cannot see identity | StaffComplaintView excludes ComplaintSubmitters; History masking | FR-35, FR-70 |
| Internal notes | ProgressNotes separate from ComplaintHistory (student-visible) | FR-39, BR-07 |


# 6. Integrity Rules

**Table 6-1 Integrity rules**

| ID | Rule |
|--------|--------------------------------------------------------------------------------------------|
| IR-01 | Complaints.status may change only through the transition guard of SRS Table 17-2 and every change inserts a ComplaintHistory record in the same transaction. |
| IR-02 | At most one ComplaintAssignments row per complaint has is_current = true. |
| IR-03 | At most one ReopeningRequests row per complaint has status = PENDING. |
| IR-04 | ReopeningRequests: decided_by and decided_at are set iff status is not PENDING; decision_reason is required when status = REJECTED. |
| IR-05 | A Complaints row can have status RESOLVED only if a ComplaintResolutions row with a non-empty summary exists for the current cycle (BR-19). |
| IR-06 | Feedback.resolution_id is unique; its complaint must be RESOLVED or CLOSED. |
| IR-07 | Users.department_id is required for Staff and null for Students and Admins. |
| IR-08 | Permissions with is_dedicated = true cannot appear in RolePermissions. |
| IR-09 | ComplaintHistory, ProgressNotes, ComplaintResolutions, Feedback and AuditLogs are append-only (no update or delete by the application). |
| IR-10 | Users, Departments and Categories with dependent rows are deactivated, never deleted. |


# 7. Data Dictionary

Columns: Null (N = not null, Y = nullable); Key (PK primary key, FK foreign key, UK unique).

## 7.1 Roles

Role of a user: STUDENT, DEPARTMENT_STAFF or ADMIN.

**Table 7-1 Roles**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | INTEGER | N | PK |  | Role identifier |
| name | VARCHAR(30) | N | UK | one of STUDENT, DEPARTMENT_STAFF, ADMIN | Role name |


## 7.2 Permissions

Named permissions. Dedicated permissions (VIEW_ANONYMOUS_IDENTITY, MANAGE_PERMISSIONS) can be granted to individual users only.

**Table 7-2 Permissions**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | INTEGER | N | PK |  | Permission identifier |
| code | VARCHAR(60) | N | UK | uppercase code | Permission code, for example VIEW_ANONYMOUS_IDENTITY |
| description | VARCHAR(200) | Y |  |  | Meaning |
| is_dedicated | BOOLEAN | N |  | default false | True = never attached to a role (BR-05) |


## 7.3 RolePermissions

Permissions that every user of a role has (junction).

**Table 7-3 RolePermissions**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| role_id | INTEGER | N | PK, FK | FK Roles.id | Role |
| permission_id | INTEGER | N | PK, FK | FK Permissions.id; permission.is_dedicated must be false | Permission |


## 7.4 Departments

College departments that resolve complaints.

**Table 7-4 Departments**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Department identifier |
| name_en | VARCHAR(100) | N | UK |  | English name |
| name_ar | VARCHAR(100) | N | UK |  | Arabic name |
| is_active | BOOLEAN | N |  | default true | Inactive departments receive no assignments |
| created_at | TIMESTAMP | N |  | UTC | Creation time |


## 7.5 Users

Accounts of Students, Department Staff and Admins.

**Table 7-5 Users**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | User identifier |
| login_id | VARCHAR(30) | N | UK |  | University ID (Student) or Staff ID (Staff/Admin) |
| full_name | VARCHAR(120) | N |  |  | Display name |
| password_hash | VARCHAR(255) | N |  | salted adaptive hash only | Password hash (NFR-05) |
| role_id | INTEGER | N | FK | FK Roles.id | Role |
| department_id | UUID | Y | FK | FK Departments.id; required iff role = DEPARTMENT_STAFF, null otherwise (FR-66) | Department of a Staff member |
| status | VARCHAR(10) | N |  | CHECK in (ACTIVE, INACTIVE) | Account status (FR-07, FR-61) |
| preferred_language | CHAR(2) | N |  | CHECK in (ar, en); default en | Interface language (FR-77) |
| failed_login_count | INTEGER | N |  | default 0 | Consecutive failed logins (FR-03) |
| locked_until | TIMESTAMP | Y |  | UTC | End of lockout |
| must_change_password | BOOLEAN | N |  | default true for new/reset | Forces password change (FR-08) |
| created_at | TIMESTAMP | N |  | UTC | Creation time |
| last_login_at | TIMESTAMP | Y |  | UTC | Last successful login |


## 7.6 UserPermissions

Direct grants of permissions to a user, with history of revocation.

**Table 7-6 UserPermissions**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Grant identifier |
| user_id | UUID | N | FK | FK Users.id; user must be an Admin | Receiving Admin |
| permission_id | INTEGER | N | FK | FK Permissions.id | Granted permission |
| granted_by | UUID | N | FK | FK Users.id; grantor holds MANAGE_PERMISSIONS (FR-65) | Grantor |
| granted_at | TIMESTAMP | N |  | UTC | Grant time |
| revoked_at | TIMESTAMP | Y |  | UTC | Revocation time; null = active |
| (unique) |  |  | UK | one active grant per (user_id, permission_id) where revoked_at is null | Prevents duplicate active grants |


## 7.7 Categories

Complaint categories.

**Table 7-7 Categories**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Category identifier |
| name_en | VARCHAR(100) | N | UK |  | English name |
| name_ar | VARCHAR(100) | N | UK |  | Arabic name |
| default_department_id | UUID | Y | FK | FK Departments.id | Suggested department (A-17) |
| is_active | BOOLEAN | N |  | default true | Inactive categories are not offered for new complaints |


## 7.8 Complaints

A complaint. Contains NO submitter reference (see ComplaintSubmitters).

**Table 7-8 Complaints**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Complaint identifier |
| complaint_no | VARCHAR(16) | N | UK | format CC-YYYY-NNNNNN | Public complaint number (FR-13) |
| title | VARCHAR(150) | N |  | length 5-150 | Title |
| description | VARCHAR(2000) | N |  | length 20-2000 | Description |
| location | VARCHAR(200) | N |  | length 3-200 | Problem location |
| category_id | UUID | N | FK | FK Categories.id | Category |
| status | VARCHAR(20) | N |  | CHECK in the 8 statuses; changes only through the transition guard | Current status |
| is_anonymous | BOOLEAN | N |  | default false | Anonymity flag (FR-12) |
| submitted_at | TIMESTAMP | N |  | UTC | Submission time |
| updated_at | TIMESTAMP | N |  | UTC | Last change |


## 7.9 ComplaintSubmitters

RESTRICTED. Link from a complaint to its submitting Student. Never read by staff-facing queries (FR-14, NFR-07).

**Table 7-9 ComplaintSubmitters**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| complaint_id | UUID | N | PK, FK | FK Complaints.id; 1:1 | Complaint |
| student_id | UUID | N | FK | FK Users.id; user must be a Student; encrypted at rest | Submitting Student |
| created_at | TIMESTAMP | N |  | UTC | Link creation time |


## 7.10 Attachments

Image attachments (metadata; file content is stored outside the database).

**Table 7-10 Attachments**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Attachment identifier |
| complaint_id | UUID | N | FK | FK Complaints.id; max 5 per complaint (FR-11) | Complaint |
| stored_key | VARCHAR(200) | N | UK | generated, non-guessable | Storage key (original file name is not kept, so it cannot reveal identity) |
| mime_type | VARCHAR(20) | N |  | CHECK in (image/jpeg, image/png) | Verified content type |
| size_bytes | INTEGER | N |  | CHECK 1 to 5242880 | Size, at most 5 MB (BR-10) |
| sha256 | CHAR(64) | N |  |  | Content checksum |
| uploaded_at | TIMESTAMP | N |  | UTC | Upload time |


## 7.11 ComplaintHistory

Immutable log of status changes and reassignments (BR-23).

**Table 7-11 ComplaintHistory**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | History identifier |
| complaint_id | UUID | N | FK | FK Complaints.id | Complaint |
| previous_status | VARCHAR(20) | Y |  | null only for the first record | Previous status |
| new_status | VARCHAR(20) | N |  | CHECK in the 8 statuses | New status (equal to previous status for a reassignment T-07) |
| changed_by | UUID | Y | FK | FK Users.id | Responsible user (masked as 'Anonymous' when it is the submitter of an anonymous complaint) |
| details | VARCHAR(1000) | Y |  | student-visible text | Reason or details |
| changed_at | TIMESTAMP | N |  | UTC | Time of change |
| (rule) |  |  |  | append-only: no UPDATE or DELETE | FR-43 |


## 7.12 ComplaintAssignments

Assignments of a complaint to departments over time.

**Table 7-12 ComplaintAssignments**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Assignment identifier |
| complaint_id | UUID | N | FK | FK Complaints.id | Complaint |
| department_id | UUID | N | FK | FK Departments.id; department active at assignment | Receiving department |
| assigned_by | UUID | N | FK | FK Users.id; Admin | Assigning Admin |
| reason | VARCHAR(1000) | Y |  | mandatory for reassignment | Reassignment reason |
| is_current | BOOLEAN | N |  | unique: at most one true per complaint_id (FR-33) | Current assignment flag |
| assigned_at | TIMESTAMP | N |  | UTC | Assignment time |


## 7.13 ProgressNotes

Internal notes by Staff. Never exposed to Students (BR-07).

**Table 7-13 ProgressNotes**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Note identifier |
| complaint_id | UUID | N | FK | FK Complaints.id | Complaint |
| author_id | UUID | N | FK | FK Users.id; Staff | Author |
| note_text | VARCHAR(2000) | N |  | length 1-2000 | Note |
| created_at | TIMESTAMP | N |  | UTC; append-only | Creation time |


## 7.14 ComplaintResolutions

One record per resolution; supports repeated reopening (A-19).

**Table 7-14 ComplaintResolutions**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Resolution identifier |
| complaint_id | UUID | N | FK | FK Complaints.id | Complaint |
| resolution_no | INTEGER | N |  | unique with complaint_id; starts at 1 | Sequence number within the complaint |
| resolved_by | UUID | N | FK | FK Users.id; Staff | Resolving Staff member |
| summary | VARCHAR(2000) | N |  | length 10-2000 (BR-19) | Resolution details |
| resolved_at | TIMESTAMP | N |  | UTC | Time of resolution |


## 7.15 ReopeningRequests

Reopening requests and Admin decisions; all are preserved (BR-16).

**Table 7-15 ReopeningRequests**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Request identifier |
| complaint_id | UUID | N | FK | FK Complaints.id; unique where status = PENDING (BR-18, FR-49) | Complaint |
| requested_by | UUID | N | FK | FK Users.id; the submitter Student | Requesting Student |
| reason | VARCHAR(1000) | N |  | length 10-1000 | Student's reason |
| status | VARCHAR(10) | N |  | CHECK in (PENDING, APPROVED, REJECTED) | Request status |
| requested_at | TIMESTAMP | N |  | UTC | Request time |
| decided_by | UUID | Y | FK | FK Users.id; Admin; not null iff status <> PENDING | Deciding Admin |
| decided_at | TIMESTAMP | Y |  | UTC; not null iff status <> PENDING | Decision time |
| decision_reason | VARCHAR(1000) | Y |  | not null when status = REJECTED (BR-15) | Reason for the decision |


## 7.16 Feedback

Student rating of one resolution. Holds no Student reference.

**Table 7-16 Feedback**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Feedback identifier |
| resolution_id | UUID | N | UK, FK | FK ComplaintResolutions.id; 1:0..1 (FR-56) | Rated resolution |
| rating | SMALLINT | N |  | CHECK 1 to 5 (BR-08) | Stars |
| comment | VARCHAR(1000) | Y |  |  | Optional comment |
| submitted_at | TIMESTAMP | N |  | UTC | Submission time |


## 7.17 Notifications

In-app notifications.

**Table 7-17 Notifications**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Notification identifier |
| user_id | UUID | N | FK | FK Users.id | Recipient |
| complaint_id | UUID | Y | FK | FK Complaints.id | Related complaint |
| type | VARCHAR(40) | N |  |  | Event type, for example STATUS_CHANGED, REOPENING_DECIDED |
| message | VARCHAR(500) | N |  | no identity, no internal note text (FR-25) | Message text key/params |
| is_read | BOOLEAN | N |  | default false | Read flag |
| created_at | TIMESTAMP | N |  | UTC | Creation time |
| read_at | TIMESTAMP | Y |  | UTC | Time read |


## 7.18 AuditLogs

Append-only security audit records (FR-68, FR-71).

**Table 7-18 AuditLogs**

| Attribute | Type | Null | Key | Constraints | Description |
|----------------|-------------|------|--------|-----------------------------|-----------------------------|
| id | UUID | N | PK |  | Audit record identifier |
| event_type | VARCHAR(40) | N |  | LOGIN_SUCCESS, LOGIN_FAILURE, ANON_IDENTITY_ACCESS, PERMISSION_GRANTED, PERMISSION_REVOKED | Event |
| actor_user_id | UUID | Y | FK | FK Users.id | Acting user (null for unknown login ID) |
| complaint_id | UUID | Y | FK | FK Complaints.id | Target complaint (identity access) |
| outcome | VARCHAR(10) | N |  | CHECK in (SUCCESS, DENIED, FAILURE) | Result |
| justification | VARCHAR(1000) | Y |  | required for ANON_IDENTITY_ACCESS | Reason entered by the Admin |
| ip_address | VARCHAR(45) | Y |  |  | Source address |
| details | VARCHAR(500) | Y |  |  | Further details |
| created_at | TIMESTAMP | N |  | UTC; append-only | Event time |

