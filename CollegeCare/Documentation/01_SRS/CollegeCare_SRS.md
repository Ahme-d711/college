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
Software Requirements Specification (SRS)
:::

::: {custom-style="CoverSmall"}
Prepared according to an IEEE 830 / ISO 29148 style academic template
:::

::: {custom-style="CoverSmall"}
Document ID: CC-SRS-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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


# 3. Introduction

This document is the Software Requirements Specification (SRS) of **CollegeCare - College Complaints & Issue Management System**, a university Software Engineering project. It states *what* the system shall do and the rules it shall obey. It does not choose a technology stack and contains no implementation.

## 3.1 Document conventions

- Requirement identifiers: **FR-nn** functional, **NFR-nn** non-functional, **BR-nn** business rule, **A-nn** assumption, **UC-nn** use case, **T-nn** status transition.
- The word *shall* marks a mandatory requirement. Every requirement is written to be testable.
- Values marked *configurable* are defaults that the college may change without changing the design.
- Business rules BR-01 to BR-25 are **final decisions** of the project owner. Rules and values that were not decided are listed as assumptions (Section 13) and in the document *Unresolved Assumptions*.

## 3.2 Related documents

| Document | Location |
|---------------------------------------------------------------------------|-------------------------|
| Use Case Diagram and 19 Use Case Descriptions | 02_Use_Cases |
| UML Diagrams (Context, Component, Class, Sequence, Activity, State, Use Case, Dependency) | 03_UML_Diagrams |
| Database Design (ERD and Data Dictionary) | 04_Database_Design |
| UI/UX Wireframes and UI Design Guide | 05_UI_UX |
| Requirements Traceability Matrix and Unresolved Assumptions | 06_Traceability |


# 4. Purpose

The purpose of this SRS is to give students, department staff, administrators, the course instructor and the future development team one agreed, testable description of CollegeCare. It is the basis for the use cases, the UML models, the database design, the user-interface design, the test cases and, after explicit approval, the implementation.

# 5. Scope

CollegeCare is a centralized web platform for submitting, routing, tracking and resolving complaints about college **maintenance**, college **facilities** and **student services**.

## 5.1 Included

Authentication; complaint submission; anonymous complaints; complaint categories; image attachments; complaint tracking; complaint assignment; complaint status management; complaint history; notifications; reopening requests; reopening approval; student feedback; administrative dashboard; reports.

## 5.2 Excluded

Academic grades; examination management; course registration; attendance; financial payments; a complete university ERP; faculty academic management.

# 6. Problem Statement

Students meet problems in the college: maintenance, electrical and lighting failures, air-conditioning failures, internet and network problems, computer laboratory equipment problems, classroom and lecture hall problems, cleaning and sanitation problems, student service complaints and delays in student services.

Traditional complaint methods lack centralized complaint management, complaint tracking, clear responsibility assignment, transparent complaint status, historical records, effective communication and performance monitoring. CollegeCare solves these problems with one central digital platform.

# 7. Objectives

**Table 7-1 Project objectives and the requirements that realize them**

| ID | Objective | Realized by |
|------------|--------------------------------------------------|--------------------------------------|
| O-1 | Make complaint submission easy | FR-09 to FR-13, NFR-11 |
| O-2 | Centralize college complaints | FR-26, FR-27 |
| O-3 | Organize complaint processing | FR-28 to FR-45 |
| O-4 | Assign complaints to responsible departments | FR-29, FR-30, FR-33 |
| O-5 | Allow students to track their complaints | FR-17 to FR-19, FR-21, FR-24 |
| O-6 | Support anonymous submission | FR-12, FR-14 |
| O-7 | Protect student privacy | FR-14, FR-15, FR-67 to FR-71 |
| O-8 | Improve complaint resolution | FR-36 to FR-39, FR-46 to FR-54 |
| O-9 | Maintain complaint history | FR-19, FR-43, FR-54 |
| O-10 | Provide reports and statistics | FR-72 to FR-76 |
| O-11 | Improve student satisfaction | FR-55 to FR-58 |


# 8. Definitions and Abbreviations

**Table 8-1 Definitions**

| Term | Meaning |
|-------------------------|---------------------------------------------------------------------------|
| Complaint | A report by a Student about a maintenance, facility or student-service problem. |
| Anonymous complaint | A complaint whose submitter is hidden from Department Staff and from Admins without the dedicated permission. |
| Student / Department Staff / Admin | The three operational roles of the system. |
| Department | An organizational unit of the college that resolves complaints (for example Maintenance, IT, Cleaning). |
| Category | A classification of a complaint chosen by the Student (for example Electrical, Network). |
| Assignment | The link between a complaint and the department responsible for it. |
| Internal progress note | A note written by Staff, visible only to Staff of the department and Admins. |
| Resolution | The recorded description of how a complaint was solved. |
| Reopening request | A Student's request to reopen a Resolved or Closed complaint, decided by an Admin. |
| VIEW_ANONYMOUS_IDENTITY | The dedicated permission that allows an Admin to see an anonymous submitter's identity. |
| MANAGE_PERMISSIONS | The permission that allows an Admin to grant or revoke VIEW_ANONYMOUS_IDENTITY (assumption A-13). |
| Audit log | An append-only record of security-relevant events. |
| SRS | Software Requirements Specification. |
| UML | Unified Modeling Language. |
| ERD | Entity-Relationship Diagram. |
| RTM | Requirements Traceability Matrix. |
| RBAC | Role-based access control. |
| RTL / LTR | Right-to-left (Arabic) / left-to-right (English) text direction. |
| EXIF | Metadata embedded in image files (for example camera, date, GPS location). |
| UTC | Coordinated Universal Time. |


# 9. Overall System Description

## 9.1 Product perspective

CollegeCare is a new, self-contained web application. It is not a module of an existing university system. In this version it has no mandatory integration with another system (assumptions A-01 and A-02). Section 20 and the Context Diagram describe the external entities.

## 9.2 Product functions (summary)

1. A Student submits a complaint (optionally anonymous, with images) and tracks it until it is Resolved or Closed.
2. An Admin reviews each new complaint, rejects invalid ones or assigns valid ones to a department.
3. Department Staff work on assigned complaints, add internal notes and record the resolution.
4. The Student is notified of every change, may give feedback and may ask for reopening; an Admin decides.
5. Admins manage users, departments and categories and read reports and feedback.
6. Anonymous identities are protected and every attempt to see one is audited.

## 9.3 Main data flow

Student - complaint - Admin - department Staff - resolution - Student - feedback or reopening - Admin. Figures in the UML package show the same flow as Activity, State and Sequence diagrams.

# 10. User Classes and Characteristics

**Table 10-1 User classes**

| Class | Description | Main needs | Access limits |
|-------------|-----------------------------|-----------------------------|-----------------------------|
| Student (primary) | College student; frequent, non-technical user; uses phone or PC; Arabic or English. | Report problems quickly, stay anonymous when wished, see progress, give feedback. | Own complaints only (BR-21). |
| Department Staff | Employee of a college department (maintenance, IT, cleaning, student affairs); moderate computer skill. | See assigned work, update status, note progress, record the solution. | Own department's complaints only (BR-22); never anonymous identities (BR-04); notes internal (BR-07). |
| Admin | Administrative employee who coordinates complaints and system data. | Route complaints, decide reopening, manage data, see statistics. | All complaints; anonymous identity only with VIEW_ANONYMOUS_IDENTITY (BR-05). |


# 11. Operating Environment

- The system is used through a web browser (current and previous major versions of Chrome, Edge, Firefox and Safari) on desktop, tablet and mobile devices (NFR-14).
- The system runs on a server environment provided by the college or a cloud provider. The concrete technology stack is **not** decided in this phase.
- Users need an internet or campus network connection.
- The system requires storage for a relational database and for uploaded images.

# 12. System Constraints

1. Only maintenance, facilities and student services are handled (BR-25).
2. Images: JPG, JPEG, PNG; at most 5 MB each (BR-09, BR-10).
3. Staff and Student data access limits of BR-21, BR-22 and BR-04 cannot be bypassed by any interface.
4. The interface is bilingual (Arabic RTL and English LTR) and responsive.
5. Project process constraint: documentation is completed and approved before any implementation starts.

# 13. Assumptions and Dependencies

Decisions that the project owner has not made are recorded as assumptions. They were chosen to be reasonable and are marked for confirmation. They do not override any final business rule.

**Table 13-1 Assumptions (full register with impact in 06_Traceability)**

| ID | Topic | Assumption | Status |
|--------|----------------|---------------------------------------------------------------|-------------|
| A-01 | Notification channel | Notifications are in-app only. No e-mail or SMS service is assumed. If the college requires e-mail or SMS, a Notification Service integration is needed (shown as 'proposed' in the Context Diagram). | Needs confirmation |
| A-02 | Identity source | User accounts are created and managed inside CollegeCare. No integration with a college identity system (SSO/LDAP/student information system) is assumed. Shown as 'proposed' in the Context Diagram. | Needs confirmation |
| A-03 | Staff and department | A Staff member belongs to exactly one department. | Needs confirmation |
| A-04 | Closing complaints | An Admin moves Resolved complaints to Closed manually (T-10). Automatic closing after the reopening window is not adopted in this version. | Needs decision |
| A-05 | Rejecting complaints | An Admin may reject a complaint in status Submitted or Under Review with a mandatory reason (T-03, T-05). Rejected is final; the Student may submit a new complaint. | Needs confirmation |
| A-06 | Reopening eligibility | The brief says a complaint must be 'eligible' for reopening but does not define eligibility. Adopted: status Resolved or Closed, no pending request, within 14 days after the latest resolution (configurable). Rejected complaints are not eligible. | Needs confirmation |
| A-07 | Rejection of reopening from Resolved | If a reopening request was made while the complaint was Resolved and the Admin rejects it, the complaint becomes Closed (the brief states 'remains Closed'). | Needs confirmation |
| A-08 | Staff and Admin login IDs | The brief defines University ID + password for Students only. Staff and Admin log in with a Staff ID (login ID) and password. | Needs confirmation |
| A-09 | Notification recipients | Besides Students, the system notifies Staff on assignment (FR-22) and Admins on reopening requests (FR-23). | Needs confirmation |
| A-10 | Password and lockout policy | Minimum 8 characters with a letter and a digit; lock for 15 minutes after 5 failed attempts; session timeout 30 minutes. | Configurable |
| A-11 | Attachment count | A maximum of 5 images per complaint. The brief fixes format and size but not the count. | Configurable |
| A-12 | Complaint field limits | Title 5-150, description 20-2000, location 3-200 characters. | Configurable |
| A-13 | Identity-permission management | Only an Admin holding MANAGE_PERMISSIONS can grant or revoke VIEW_ANONYMOUS_IDENTITY. The first holder is created during system installation. The brief does not say who manages this permission. | Needs decision |
| A-14 | Audit log review | No screen for reading the audit log is required by the brief and none is designed in this version. Audit records are protected from change (FR-71) and can be inspected by the system owner at database level. | Needs decision |
| A-15 | Staff view of non-anonymous submitters | Staff see the name and ID of the submitter of a non-anonymous complaint, since they may need to contact the Student. | Needs confirmation |
| A-16 | Student-visible history | History shows the acting role (Student, Department, Admin) and not individual Staff names. Rejection and reopening reasons are student-visible; internal remarks belong in progress notes. | Needs confirmation |
| A-17 | Category default department | Each category has a default department used only as a pre-selected suggestion; the Admin makes the final assignment. | Needs confirmation |
| A-18 | Complaint editing | Students cannot edit or delete submitted complaints (FR-16). | Needs confirmation |
| A-19 | Resolution per cycle | Each resolution is stored as its own record (entity ComplaintResolutions, not listed in the brief) so that repeated reopening keeps every resolution and each resolution can receive one feedback. | Design decision |
| A-20 | Feedback timing | Feedback is allowed when the complaint is Resolved or Closed, once per resolution. | Needs confirmation |
| A-21 | Reports | Reports are shown on screen and exportable as CSV; PDF export is not required. | Needs confirmation |
| A-22 | Data retention | Complaint data is kept indefinitely during the project; a legal retention and deletion policy is not defined. | Open |
| A-23 | Languages for content | Interface text is bilingual. Complaint content is stored as entered by the Student and is not translated. | Needs confirmation |
| A-24 | Single college | The system serves one college (no multi-tenant structure). | Needs confirmation |
| A-25 | Supporting screen | A Change Password dialog (SUP-01) is added to the 28 required screens because FR-08 needs it. | Design decision |

**Dependencies.** The project depends on the final business rules BR-01 to BR-25; on the college providing the list of departments and categories at start-up; and on the college providing the initial Student, Staff and Admin accounts (or a file to create them).

# 14. Functional Requirements

Requirements are grouped by function. The column *UC* gives the use case that realizes the requirement. Each requirement has a test case with the same number (TC-nn) in the Requirements Traceability Matrix.

## 14.1 Authentication and Access Control

**Table 14-1 Authentication and Access Control**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-01 | Login: The system shall authenticate a user by login ID and password. For Students the login ID is the University ID. On success the system shall create a session and open the dashboard that matches the user's role. | High | UC-01 |
| FR-02 | Failed login handling: When authentication fails the system shall show one generic message that does not reveal whether the login ID or the password was wrong, shall increment the failed-attempt counter and shall write a LOGIN_FAILURE record to the audit log. | High | UC-01 |
| FR-03 | Account lockout: After 5 consecutive failed login attempts the system shall lock the account for 15 minutes (configurable). A locked account shall be refused even when the correct password is supplied. | Medium | UC-01 |
| FR-04 | Logout: The system shall allow a signed-in user to log out. After logout the session shall be invalidated and any later request that uses it shall be refused. | High | UC-01 |
| FR-05 | Session timeout: The system shall end a session after 30 minutes of inactivity (configurable) and require the user to log in again. | Medium | UC-01 |
| FR-06 | Role-based access control: The system shall check on the server, for every request, that the user's role and permissions allow the requested operation and the requested record. A refused request shall return an access-denied response that does not disclose whether the record exists. | High | UC-01 |
| FR-07 | Inactive accounts: The system shall refuse login for accounts whose status is Inactive. | High | UC-01, UC-14 |
| FR-08 | Change password: The system shall allow a signed-in user to change their own password by entering the current password and a new password of at least 8 characters that contains a letter and a digit. A user whose password was set or reset by an Admin shall be forced to change it at the next login. | Medium | UC-01 |


## 14.2 Complaint Submission

**Table 14-2 Complaint Submission**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-09 | Submit complaint: The system shall allow a Student to submit a complaint by selecting an active category and entering a title (5-150 characters), a description (20-2000 characters) and a problem location (3-200 characters). | High | UC-02 |
| FR-10 | Submission validation: The system shall validate every mandatory field and length limit before storing a complaint. If validation fails the system shall show an error beside each invalid field, keep the entered data and create no complaint record. | High | UC-02 |
| FR-11 | Image attachments: The system shall allow up to 5 image attachments per complaint. Each image shall be JPG, JPEG or PNG and at most 5 MB. The system shall validate the file extension and the actual file content, and refuse any other file with a message that names the violated rule. | High | UC-02 |
| FR-12 | Anonymous option: The submission form shall offer a 'Submit anonymously' option, unchecked by default, with a short explanation of who can and cannot see the submitter's identity. | High | UC-03 |
| FR-13 | Complaint number and initial state: On successful submission the system shall generate a unique complaint number (format CC-YYYY-NNNNNN), set the status to Submitted, write the first history record and show a confirmation to the Student that includes the complaint number. | High | UC-02 |
| FR-14 | Anonymous identity storage: For every complaint the system shall store the link between the complaint and the submitting Student in a separate restricted structure (ComplaintSubmitters). For an anonymous complaint this link shall be retained securely and shall not be returned by any staff-facing or non-permitted Admin-facing operation. | High | UC-03, UC-18 |
| FR-15 | Image metadata removal: The system shall remove embedded metadata (for example EXIF location and device data) from stored images so that an attachment cannot reveal an anonymous submitter. | Medium | UC-02, UC-03 |
| FR-16 | Complaint immutability for Students: After submission the system shall not allow a Student to edit or delete the complaint. Additional information may be supplied only through a reopening request. | Medium | UC-02 |


## 14.3 Complaint Tracking (Student)

**Table 14-3 Complaint Tracking (Student)**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-17 | List own complaints: The system shall show a Student a list of only their own complaints, including anonymous ones, with complaint number, title, category, status and submission date, sorted by newest first and filterable by status. | High | UC-04 |
| FR-18 | Complaint details (Student): The system shall show a Student the details of their own complaint: all submitted data, attachments, current status, the name of the assigned department (not individual staff names), the resolution summary when one exists and the rejection reason when the complaint was rejected. Internal progress notes shall never be shown. | High | UC-04 |
| FR-19 | Complaint history (Student): The system shall show a Student the chronological history of their own complaint: for each change the previous status, the new status, the date and time, the acting role and the student-visible reason or details. | High | UC-04 |
| FR-20 | Student isolation: The system shall refuse a Student any access to a complaint submitted by another Student, for viewing, history, attachments, reopening and feedback. | High | UC-04, UC-06, UC-07 |


## 14.4 Notifications

**Table 14-4 Notifications**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-21 | Notify Student: The system shall create an in-app notification for the submitting Student whenever the status of their complaint changes (including assignment-related status changes) and whenever a reopening request is decided. | High | UC-05 |
| FR-22 | Notify Department Staff: The system shall create an in-app notification for the active Staff members of a department when a complaint is assigned or reassigned to that department. | Medium | UC-13 |
| FR-23 | Notify Admins: The system shall create an in-app notification for all active Admins when a Student submits a reopening request. | Medium | UC-06, UC-16 |
| FR-24 | Notification center: The system shall show each user their own notifications newest first, display the unread count, allow marking one or all as read and open the related complaint from a notification. | High | UC-05 |
| FR-25 | Notification privacy: Notification content shall never contain the identity of an anonymous submitter and shall not contain internal progress notes. | High | UC-05 |


## 14.5 Complaint Processing by Admin

**Table 14-5 Complaint Processing by Admin**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-26 | All complaints list: The system shall show an Admin all complaints with filters for status, category, department and submission date range, a search by complaint number, and pagination of 20 records per page. | High | UC-13 |
| FR-27 | Complaint details (Admin): The system shall show an Admin the complete complaint record: data, attachments, status, history, all assignments, internal progress notes, resolutions and reopening requests. For an anonymous complaint the submitter field shall display 'Anonymous' unless the Admin uses the restricted identity function (FR-67). | High | UC-13, UC-16 |
| FR-28 | Start review: The system shall allow an Admin to move a complaint from Submitted to Under Review. | High | UC-13 |
| FR-29 | Assign to department: The system shall allow an Admin to assign a complaint in status Under Review to exactly one active department. The department linked to the complaint's category shall be pre-selected as a suggestion. The status shall become Assigned. | High | UC-13 |
| FR-30 | Reassign: The system shall allow an Admin to reassign a complaint in status Assigned or In Progress to a different active department, with a mandatory reason. The previous assignment shall be kept as history and the status shall become Assigned. | High | UC-13 |
| FR-31 | Reject complaint: The system shall allow an Admin to reject a complaint in status Submitted or Under Review with a mandatory reason. The status Rejected is final; the Student is notified and shall see the reason. | High | UC-13 |
| FR-32 | Close complaint: The system shall allow an Admin to move a complaint from Resolved to Closed. | Medium | UC-13 |
| FR-33 | Single current assignment: The system shall ensure that a complaint has at most one current department assignment at any time. | High | UC-13 |


## 14.6 Complaint Processing by Department Staff

**Table 14-6 Complaint Processing by Department Staff**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-34 | Assigned complaints list: The system shall show a Staff member the complaints whose current assignment is to the Staff member's own department, filterable by status (Assigned, In Progress, Resolved). | High | UC-08 |
| FR-35 | Complaint details (Staff): The system shall show a Staff member the complaint's title, description, category, location, attachments, status, history and internal notes. The submitter's name and ID shall be shown only when the complaint is not anonymous. For an anonymous complaint no submitter information of any kind shall be returned. | High | UC-09 |
| FR-36 | Start work: The system shall allow a Staff member to change the status of a complaint assigned to their department from Assigned to In Progress. | High | UC-10 |
| FR-37 | Resolve with mandatory details: The system shall allow a Staff member to change the status from In Progress to Resolved only when a resolution summary of 10-2000 characters is provided. Without it the status shall not change. | High | UC-10, UC-12 |
| FR-38 | Resolution record: The system shall store each resolution as a separate record (summary, resolving Staff member, date and time, resolution number within the complaint) so that repeated resolutions after reopening are all preserved. The Student can see the latest resolution summary. | High | UC-12, UC-04 |
| FR-39 | Internal progress notes: The system shall allow a Staff member to add a note (1-2000 characters) to a complaint currently assigned to their department while it is Assigned or In Progress. Notes shall be append-only and visible only to Staff of the assigned department and to Admins. A Student shall never receive them. | High | UC-11 |
| FR-40 | Staff transition limits: A Staff member shall be able to perform only the transitions Assigned to In Progress and In Progress to Resolved, and only on complaints assigned to their department. | High | UC-10 |
| FR-41 | Access removal on reassignment: When a complaint is reassigned to another department, Staff of the previous department shall immediately lose access to it, while the previous assignment remains in the history visible to Admins. | Medium | UC-13, UC-08 |


## 14.7 Status Lifecycle

**Table 14-7 Status Lifecycle**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-42 | Valid transitions only: The system shall allow only the status transitions defined in Table 17-2 (T-01 to T-14) and shall refuse any other transition with an error, leaving the complaint unchanged. | High | UC-10, UC-13, UC-17 |
| FR-43 | Status change record: For every status change (and every reassignment) the system shall write an immutable history record containing previous status, new status, responsible user, timestamp and the reason or details. History records shall not be editable or deletable through any interface. | High | UC-04, UC-10, UC-13 |
| FR-44 | Transition authorization: The system shall verify that the acting user's role is the role defined for the requested transition in Table 17-2. | High | UC-10, UC-13, UC-17 |
| FR-45 | Two kinds of rejection: The system shall treat rejection of a complaint (status Rejected, from Submitted or Under Review) and rejection of a reopening request (complaint stays Closed) as separate operations with separate records, reasons and notification texts. | High | UC-13, UC-17 |


## 14.8 Reopening Workflow

**Table 14-8 Reopening Workflow**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-46 | Reopening eligibility: The system shall allow a Student to request reopening of their own complaint only when its status is Resolved or Closed, no reopening request for it is pending, and the request is made within 14 days (configurable) after the latest resolution. Rejected complaints are not eligible. | High | UC-06 |
| FR-47 | Reopening reason: The system shall require the Student to enter a reopening reason of 10-1000 characters. | High | UC-06 |
| FR-48 | Create pending request: On a valid request the system shall create a reopening request with status Pending, change the complaint status to Reopening Requested, write a history record and notify the Admins (FR-23). | High | UC-06 |
| FR-49 | One pending request: The system shall allow at most one pending reopening request per complaint, including under concurrent submissions. | High | UC-06 |
| FR-50 | Review requests: The system shall show an Admin the list of reopening requests (default: Pending) and, for each, the complaint, its history, the latest resolution and the Student's reason. | High | UC-16 |
| FR-51 | Approve reopening: When an Admin approves a pending request the system shall set the request to Approved, record the decision maker and time, set the complaint status to Under Review and notify the Student. The Admin then assigns the complaint again through FR-29. | High | UC-17 |
| FR-52 | Reject reopening: When an Admin rejects a pending request the system shall require a rejection reason, set the request to Rejected, keep the complaint Closed (changing Resolved to Closed when necessary) and notify the Student with the reason. | High | UC-17 |
| FR-53 | No double decision: The system shall refuse a decision on a reopening request that is not Pending. | High | UC-17 |
| FR-54 | Reopening history and repetition: The system shall keep every reopening request with its decision permanently. After a request has been decided, a new request shall be allowed whenever the complaint is eligible again (FR-46). | High | UC-06, UC-17 |


## 14.9 Student Feedback

**Table 14-9 Student Feedback**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-55 | Submit feedback: The system shall allow a Student to submit feedback for their own complaint when it is Resolved or Closed: a rating of 1 to 5 stars (mandatory) and a comment of up to 1000 characters (optional). | High | UC-07 |
| FR-56 | One feedback per resolution: The system shall accept at most one feedback per resolution record and shall not allow editing or deleting it after submission. | High | UC-07 |
| FR-57 | Feedback by submitter only: The system shall accept feedback only from the Student who submitted the complaint. | High | UC-07 |
| FR-58 | Review feedback: The system shall show an Admin the feedback list with filters for department, rating and date, and the average rating. Feedback shall not display the identity of the Student, including for non-anonymous complaints. | Medium | UC-19 |


## 14.10 Administration of Users, Departments and Categories

**Table 14-10 Administration of Users, Departments and Categories**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-59 | Create user: The system shall allow an Admin to create a user with unique login ID, full name, role (Student, Department Staff or Admin) and, for Staff, a department. The initial password shall be marked as temporary (FR-8). | High | UC-14 |
| FR-60 | Edit user: The system shall allow an Admin to edit a user's name, role-specific data and department. Changing a user's role shall be refused when that user has complaints, assignments or history in the previous role. | Medium | UC-14 |
| FR-61 | Deactivate and reactivate user: The system shall allow an Admin to deactivate and reactivate users. Users shall never be deleted when they have history. The system shall refuse deactivating the last active Admin. | High | UC-14 |
| FR-62 | Reset password: The system shall allow an Admin to set a temporary password for a user. The temporary password shall be shown once and shall require change at next login. | Medium | UC-14 |
| FR-63 | Manage departments: The system shall allow an Admin to create and edit departments (name in English and Arabic) and to activate or deactivate them. A department with open complaints (status Assigned or In Progress) shall not be deactivated. | High | UC-15 |
| FR-64 | Manage categories: The system shall allow an Admin to create and edit categories (name in English and Arabic, default department) and to activate or deactivate them. Inactive categories shall not be offered for new complaints but remain on existing complaints. | High | UC-15 |
| FR-65 | Manage identity-access permission: The system shall allow only an Admin who holds the permission MANAGE_PERMISSIONS to grant or revoke the permission VIEW_ANONYMOUS_IDENTITY to other Admins. The permission shall not be granted by role or by default, and each grant and revocation shall be written to the audit log. | High | UC-14, UC-18 |
| FR-66 | Role and department consistency: The system shall require a department for every Staff account and shall refuse a department on Student and Admin accounts. | Medium | UC-14 |


## 14.11 Anonymous Identity Protection

**Table 14-11 Anonymous Identity Protection**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-67 | Reveal anonymous identity: The system shall allow an Admin holding VIEW_ANONYMOUS_IDENTITY to display the submitter of one anonymous complaint on the restricted identity screen, after entering a justification of at least 10 characters. Only one complaint's identity shall be shown per request. | High | UC-18 |
| FR-68 | Audit every identity attempt: The system shall write an audit record for every attempt to access an anonymous identity, whether granted or denied, containing actor, complaint, date and time, outcome, justification and source IP address. | High | UC-18 |
| FR-69 | Deny without permission: The system shall deny identity access to every user who lacks VIEW_ANONYMOUS_IDENTITY (Students, Staff and Admins without the permission), return no identity data and record the denied attempt (FR-68). | High | UC-18 |
| FR-70 | Identity exclusion: The system shall exclude anonymous submitter identities from every staff-facing view and response, from notifications to Staff and Admins, from reports and exports, from feedback lists, and from history displays (the submitter appears as 'Anonymous'). | High | UC-03, UC-09, UC-19 |
| FR-71 | Audit log protection: The system shall provide no operation to edit or delete audit records. | High | UC-18 |


## 14.12 Dashboards and Reports

**Table 14-12 Dashboards and Reports**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-72 | Complaint count reports: The system shall allow an Admin to generate a report for a chosen date range showing the number of complaints by status, by category and by department. | High | UC-19 |
| FR-73 | Performance reports: The system shall show an Admin, per department and category, the average time from submission to resolution, the reopening rate (reopening requests per resolved complaint) and the average feedback rating. | Medium | UC-19 |
| FR-74 | Report export: The system shall allow an Admin to export a generated report as CSV. | Medium | UC-19 |
| FR-75 | Aggregated report data: Reports and exports shall contain only aggregated data and shall not contain submitter identities or free-text complaint content. | High | UC-19 |
| FR-76 | Role dashboards: The system shall show: to a Student the count of own complaints per status, the five most recent complaints and the unread notification count; to Staff the count of department complaints per status; to an Admin the totals per status, the number of unassigned complaints and the number of pending reopening requests. | Medium | UC-04, UC-08, UC-19 |


## 14.13 User Interface

**Table 14-13 User Interface**

| ID | Requirement | Priority | UC |
|--------|-----------------------------------------------------------------------|---------|------------|
| FR-77 | Arabic and English: The system shall provide the complete interface in Arabic (right-to-left) and English (left-to-right), let each user choose the language and remember the choice. | Medium | UC-01 |
| FR-78 | Responsive interface: The system shall adapt every screen to desktop (>= 1024 px), tablet (768-1023 px) and mobile (< 768 px) widths without horizontal scrolling of the page. | Medium | UC-01 |


# 15. Non-Functional Requirements

**Table 15-1 Non-functional requirements**

| ID | Category | Requirement |
|--------|-----------------|---------------------------------------------------------------------------|
| NFR-01 | Performance | Under a load of 100 concurrent users, 95% of page requests shall complete within 3 seconds, and list pages shall return within 2 seconds for up to 50,000 stored complaints. |
| NFR-02 | Capacity | The system shall support at least 5,000 registered users and 50,000 complaints without architectural change. |
| NFR-03 | Availability | The system shall be available at least 99% of the time during the college's working hours, excluding announced maintenance. |
| NFR-04 | Security - transport | All communication between browser and server shall use HTTPS (TLS 1.2 or higher). |
| NFR-05 | Security - passwords | Passwords shall be stored only as salted, adaptive hashes (for example bcrypt or Argon2) and shall never be logged or returned. |
| NFR-06 | Security - web attacks | The system shall be protected against the OWASP Top 10 risks relevant to it, including SQL injection, cross-site scripting, cross-site request forgery and broken access control. |
| NFR-07 | Security - anonymous identity | The submitter link of anonymous complaints shall be stored in a separate, access-restricted structure and encrypted at rest (field-level or storage-level). |
| NFR-08 | Security - files | Uploaded files shall be stored outside any publicly served location under generated names, never executed, and served only through an authorization check. |
| NFR-09 | Auditability | Audit records shall be retained for at least 1 year (configurable) and shall be append-only. |
| NFR-10 | Data integrity | Multi-step operations (for example status change plus history plus notification) shall be atomic: either all parts are stored or none. |
| NFR-11 | Usability | A trained Student shall be able to submit a complaint in at most 3 minutes and at most 5 screens or steps from the dashboard. |
| NFR-12 | Accessibility | The interface shall meet WCAG 2.1 level AA for contrast, keyboard navigation and form labelling. |
| NFR-13 | Localization | All user-visible text shall be externalized so that Arabic and English are complete and consistent; dates shall be displayed in the user's language format. |
| NFR-14 | Compatibility | The system shall work in the current and previous major versions of Chrome, Edge, Firefox and Safari, on desktop and mobile. |
| NFR-15 | Maintainability | The system shall be organized in the layered, modular structure of the Component and Dependency diagrams, with no circular dependencies between modules. |
| NFR-16 | Testability | Each functional requirement shall have at least one test case (Requirements Traceability Matrix) and business rules shall be testable without the user interface. |
| NFR-17 | Backup and recovery | Data shall be backed up daily, and restoration shall be possible with a data loss of no more than 24 hours. |
| NFR-18 | Time handling | Timestamps shall be stored in UTC and displayed in the college's local time zone. |
| NFR-19 | Logging | Errors shall be logged without sensitive content (passwords, identity links, complaint free text). |
| NFR-20 | Concurrency | The system shall handle simultaneous actions on the same complaint safely (for example two Admins deciding one reopening request) so that only one succeeds. |


# 16. Business Rules

Business rules marked *Final decision* come directly from the project owner and are reflected in every document and diagram. BR-26 and BR-27 are consequences that make the final decisions testable.

**Table 16-1 Business rules**

| ID | Rule | Origin |
|--------|---------------------------------------------------------------------------|-----------------|
| BR-01 | Student authentication uses University ID and password. | Final decision |
| BR-02 | Anonymous complaint submission is supported. | Final decision |
| BR-03 | The identity of an anonymous submitter is retained securely, not deleted. | Final decision |
| BR-04 | Department Staff may never access the identity of an anonymous submitter. | Final decision |
| BR-05 | Only an Admin who holds the dedicated permission VIEW_ANONYMOUS_IDENTITY may view an anonymous submitter's identity. The permission is not granted automatically to Admins. | Final decision |
| BR-06 | Every attempt to access an anonymous identity (granted or denied) is recorded in the audit log. | Final decision |
| BR-07 | Staff progress notes are internal and never visible to Students. | Final decision |
| BR-08 | Student feedback consists of 1-5 stars and an optional comment. | Final decision |
| BR-09 | Allowed image formats are JPG, JPEG and PNG. | Final decision |
| BR-10 | The maximum image size is 5 MB per image. | Final decision |
| BR-11 | A reopening request is submitted by the Student. | Final decision |
| BR-12 | A reopening request is decided (approved or rejected) by an Admin. | Final decision |
| BR-13 | An approved reopening returns the complaint to Under Review. | Final decision |
| BR-14 | A rejected reopening leaves the complaint Closed. | Final decision |
| BR-15 | A reason is required when rejecting a reopening request. | Final decision |
| BR-16 | Reopening history is preserved. | Final decision |
| BR-17 | Multiple reopening requests are allowed, each after the previous one has been decided. | Final decision |
| BR-18 | A complaint may have at most one pending reopening request. | Final decision |
| BR-19 | Resolution details are mandatory before a complaint can be marked Resolved. | Final decision |
| BR-20 | Arbitrary status transitions are not allowed; only the transitions of Table 17-2 are valid. | Final decision |
| BR-21 | A Student can access only their own complaints. | Final decision |
| BR-22 | Department Staff can access only complaints currently assigned to their department. | Final decision |
| BR-23 | Every status change records previous status, new status, responsible user, timestamp and reason or details. | Final decision |
| BR-24 | Rejection of a complaint (status Rejected) and rejection of a reopening request (complaint stays Closed) are different things. | Final decision |
| BR-25 | The system covers only college maintenance, facilities and student services. | Final decision |
| BR-26 | A complaint is eligible for a reopening request when its status is Resolved or Closed, it has no pending request, and the request is made within 14 days after the latest resolution. | Assumption A-06 |
| BR-27 | A complaint has exactly one current department assignment once it has left Under Review for the first time. | Derived from final decisions |


# 17. Complaint Status Lifecycle

## 17.1 Statuses

**Table 17-1 Statuses**

| Status | Meaning | Who can set it |
|------------------|-------------------------------------------------------|---------------------------|
| Submitted | Complaint received and stored; waiting for Admin review. | System, on Student submission |
| Under Review | An Admin is examining the complaint (also after an approved reopening). | Admin |
| Assigned | Complaint is assigned to a department; work not started. | Admin |
| In Progress | Department Staff are working on it. | Department Staff |
| Resolved | Staff recorded a resolution (mandatory details); waiting for closure, feedback or reopening. | Department Staff |
| Reopening Requested | A Student asked to reopen a Resolved or Closed complaint; an Admin decision is pending. | Student |
| Closed | Handling finished (or a reopening request was rejected). Can still be reopened if eligible. | Admin |
| Rejected | Complaint refused as invalid, duplicate or out of scope. Final. | Admin |

## 17.2 Valid transitions

Only the transitions of Table 17-2 are allowed (BR-20, FR-42). Every transition records previous status, new status, responsible user, timestamp and reason or details (BR-23, FR-43). T-07 and T-08 are reassignments; T-07 leaves the status unchanged but is recorded in the history.

**Table 17-2 Valid status transitions**

| ID | From | To | Actor | Guard / condition | Mandatory data |
|-------|-------------|-------------|-----------------|----------------------------|----------------------|
| T-01 | (none) | Submitted | Student (via system) | Valid submission (FR-09, FR-10, FR-11) | Complaint data; anonymous flag |
| T-02 | Submitted | Under Review | Admin | Admin opens the complaint for review | None |
| T-03 | Submitted | Rejected | Admin | Complaint is out of scope, duplicate or invalid | Rejection reason (mandatory) |
| T-04 | Under Review | Assigned | Admin | An active department is selected | Department; assignment note (optional) |
| T-05 | Under Review | Rejected | Admin | Complaint is out of scope, duplicate or invalid | Rejection reason (mandatory) |
| T-06 | Assigned | In Progress | Department Staff (assigned dept.) | Staff member belongs to the current assigned department | None (optional internal note) |
| T-07 | Assigned | Assigned | Admin | Reassignment to a different active department | New department; reassignment reason (mandatory) |
| T-08 | In Progress | Assigned | Admin | Reassignment to a different active department | New department; reassignment reason (mandatory) |
| T-09 | In Progress | Resolved | Department Staff (assigned dept.) | Resolution details are provided | Resolution summary (mandatory, 10-2000 chars) |
| T-10 | Resolved | Closed | Admin | Admin confirms closure | Closure note (optional) |
| T-11 | Resolved | Reopening Requested | Student (submitter) | Eligible per BR-26 and no pending request (BR-18) | Reopening reason (mandatory) |
| T-12 | Closed | Reopening Requested | Student (submitter) | Eligible per BR-26 and no pending request (BR-18) | Reopening reason (mandatory) |
| T-13 | Reopening Requested | Under Review | Admin | Request is approved (BR-13) | Approval note (optional) |
| T-14 | Reopening Requested | Closed | Admin | Request is rejected (BR-14) | Rejection reason (mandatory, BR-15) |

All pairs of statuses that are not in Table 17-2 are invalid. In particular: Rejected has no outgoing transition; Resolved can be reached only from In Progress and only with resolution details (BR-19, T-09); a Student can never change a status except by requesting reopening (T-11, T-12); Staff can perform only T-06 and T-09.

![Figure 17-1 Complaint state diagram (the same diagram is in the UML package)](../03_UML_Diagrams/State_Diagram/State_Diagram.png){width=100%}

## 17.3 Two different rejections

**Table 17-3 Complaint rejection compared with reopening rejection (BR-24, FR-45)**

|  | Rejection of a complaint | Rejection of a reopening request |
|--------------------|----------------------------------------|----------------------------------------|
| Decided by | Admin | Admin |
| Applies to | Complaint in Submitted or Under Review (T-03, T-05) | Pending reopening request (T-14) |
| Resulting complaint status | **Rejected** (final) | **Closed** (the complaint remains closed) |
| Reason | Mandatory | Mandatory (BR-15) |
| Record | History record of the complaint | Reopening request with status Rejected + history record |
| Student can | Submit a new complaint | Submit a new request later if eligible (BR-17, BR-26) |


# 18. Reopening Workflow

## 18.1 Steps

1. The Student submits a complaint.
2. The complaint is processed.
3. The complaint becomes Resolved (by Staff) or Closed (by an Admin).
4. The Student can request reopening.
5. The Student must provide a reason (10-1000 characters).
6. The system records a Pending reopening request and sets the complaint to Reopening Requested.
7. An Admin reviews the request.
8. The Admin approves or rejects it.
9. If approved, the complaint returns to Under Review (T-13).
10. The Admin reviews and assigns it again (T-04).
11. If rejected, the complaint remains Closed (T-14); a reason is mandatory.
12. The Student receives a notification of the decision.

## 18.2 Rules

**Table 18-1 Reopening rules**

| Rule | Requirement |
|------------------------------------------------------------|----------------------------------------|
| Only one pending request per complaint | BR-18, FR-49, NFR-20 |
| New request after a decision, if the complaint is eligible again | BR-17, FR-54 |
| Eligibility: Resolved or Closed, no pending request, within 14 days after the latest resolution | BR-26 (assumption A-06), FR-46 |
| Reason mandatory for the request and for a rejection | FR-47, FR-52, BR-15 |
| History of all requests preserved | BR-16, FR-54 |
| A decision can be taken only once | FR-53 |

![Figure 18-1 Sequence: request reopening](../03_UML_Diagrams/Sequence_Diagrams/SD-05_Request_Reopening.png){width=85%}

![Figure 18-2 Sequence: Admin decides reopening](../03_UML_Diagrams/Sequence_Diagrams/SD-06_Admin_Decides_Reopening.png){width=85%}

# 19. Privacy and Security Requirements

## 19.1 Anonymous identity protection

Anonymous submission is supported and the identity is **retained securely** (BR-02, BR-03). Protection is layered:

1. **Separation:** the link between complaint and submitting Student is stored only in the restricted structure ComplaintSubmitters (FR-14, NFR-07).
2. **Exclusion:** no staff-facing view, response, notification, history display, report, export or feedback list contains the identity (FR-70).
3. **Permission:** only an Admin holding VIEW_ANONYMOUS_IDENTITY can see it, one complaint at a time, with a written justification (FR-67, BR-05). The permission is not given by role and not to all Admins (FR-65).
4. **Audit:** every attempt, granted or denied, is recorded and the record cannot be changed (FR-68, FR-71, BR-06).
5. **Image privacy:** metadata is removed from images (FR-15).

## 19.2 Access control summary

**Table 19-1 Access matrix**

| Data / operation | Student | Dept. Staff | Admin | Admin + VIEW_ANONYMOUS_IDENTITY |
|------------------------------|-------------|-------------|---------------------|-----------------------|
| Own complaints (incl. anonymous) | Yes | - | - | - |
| Complaints of the own department | - | Yes | - | - |
| All complaints | - | - | Yes | Yes |
| Submitter of a non-anonymous complaint | own only | Yes (A-15) | Yes | Yes |
| Submitter of an anonymous complaint | own only | **Never** | **No** | Yes, with justification, audited |
| Internal progress notes | **Never** | Own dept. | Yes | Yes |
| Change status | Reopening request only | T-06, T-09 | T-02, T-03, T-04, T-05, T-07, T-08, T-10, T-13, T-14 | same |
| Manage users, departments, categories | - | - | Yes | Yes |
| Grant identity permission | - | - | Only with MANAGE_PERMISSIONS | Only with MANAGE_PERMISSIONS |

## 19.3 General security requirements

See NFR-04 to NFR-10 and FR-01 to FR-08 (authentication, lockout, session timeout, password policy) and FR-06 (server-side authorization on every request).

# 20. External Interface Requirements

## 20.1 User interfaces

Three role-specific interfaces (Student, Department Staff, Admin) with 28 required screens and one supporting dialog, described in 05_UI_UX. They are bilingual (FR-77) and responsive (FR-78) and follow one design system.

## 20.2 Software interfaces

**Table 20-1 External software interfaces**

| Interface | Status | Description |
|---------------------------|------------------|-------------------------------------------------------|
| Web browser | Confirmed | All users access the system through a standard web browser over HTTPS. |
| Notification Service (e-mail/SMS) | **Proposed** (A-01) | Not required in this version; notifications are in-app. Shown dashed in the Context Diagram. |
| College Identity Source (SSO/student records) | **Proposed** (A-02) | Not required; accounts are managed inside CollegeCare. Shown dashed in the Context Diagram. |

## 20.3 Communication interfaces

HTTPS (TLS 1.2 or higher) between browser and server (NFR-04). A REST-style interface between the user interface and the application is planned for implementation and will be fixed after approval.

## 20.4 Hardware interfaces

None. Users need a device with a browser; image upload may use the device camera or gallery.

![Figure 20-1 Context diagram](../03_UML_Diagrams/Context_Diagram/Context_Diagram.png){width=85%}

# 21. Data Requirements

## 21.1 Logical data entities

**Table 21-1 Logical entities (details in 04_Database_Design)**

| Entity | Purpose |
|----------------------------------------|------------------------------------------------------------|
| Users, Roles, Permissions, RolePermissions, UserPermissions | Accounts, roles and permissions, including the dedicated identity permission |
| Departments, Categories | Responsible units and complaint classification |
| Complaints | The complaint itself, status and anonymity flag |
| ComplaintSubmitters | Restricted link between complaint and submitting Student |
| Attachments | Image metadata (the files are stored separately) |
| ComplaintHistory | Immutable log of status changes and reassignments |
| ComplaintAssignments | Assignments to departments over time |
| ProgressNotes | Internal notes by Staff |
| ComplaintResolutions | Resolution records, one per resolution (A-19) |
| ReopeningRequests | Reopening requests and decisions |
| Feedback | Student rating and comment, one per resolution |
| Notifications | In-app notifications |
| AuditLogs | Append-only security audit records |

## 21.2 Data limits

**Table 21-2 Data limits**

| Data item | Limit |
|----------------------------------------|------------------------------------------------------------|
| Complaint title / description / location | 5-150 / 20-2000 / 3-200 characters (A-12) |
| Attachments | up to 5 per complaint; JPG, JPEG, PNG; 5 MB each (BR-09, BR-10, A-11) |
| Resolution summary | 10-2000 characters |
| Internal note | 1-2000 characters |
| Reopening reason | 10-1000 characters |
| Feedback | rating 1-5; comment up to 1000 characters (BR-08) |
| Identity justification / rejection reason | at least 10 characters |
| Complaint number | CC-YYYY-NNNNNN, unique |
| Password | at least 8 characters with a letter and a digit (A-10) |

## 21.3 Retention and integrity

History, reopening requests, resolutions, feedback and audit records are never deleted by the application. Users with history are deactivated, not deleted (FR-61). The retention period for legal purposes is not defined (A-22). Multi-step changes are atomic (NFR-10).

# 22. Acceptance Criteria

The system is accepted when all of the following are demonstrated in a test run, with results recorded.

**Table 22-1 Acceptance criteria**

| ID | Acceptance criterion | Requirements |
|--------|-------------------------------------------------------------------|-------------------------|
| AC-01 | A Student can log in with University ID and password, log out and is locked out after 5 failed attempts. | FR-01 to FR-05, BR-01 |
| AC-02 | A Student can submit a complaint with category, title, description, location and up to 5 valid images; invalid files and fields are refused with clear messages. | FR-09 to FR-13, BR-09, BR-10 |
| AC-03 | An anonymous complaint shows no submitter to Staff or to Admins without the permission, in every screen, response, notification, report and history. | FR-14, FR-70, BR-02 to BR-04 |
| AC-04 | An Admin with VIEW_ANONYMOUS_IDENTITY can see an identity only after a justification; every attempt, including denied ones, is in the audit log; Staff and other Admins are denied. | FR-67 to FR-69, BR-05, BR-06 |
| AC-05 | A complaint travels Submitted, Under Review, Assigned, In Progress, Resolved, Closed; all other transitions are refused; each change has a complete history record. | FR-28 to FR-45, BR-19, BR-20, BR-23 |
| AC-06 | Staff see only their department's complaints and cannot read or change others; internal notes never reach a Student. | FR-34 to FR-41, BR-07, BR-22 |
| AC-07 | A Student sees only own complaints, their status, history and notifications. | FR-17 to FR-21, FR-24, BR-21 |
| AC-08 | Reopening: only eligible complaints; one pending request; approval returns Under Review; rejection with reason keeps Closed; no double decision; repeated reopening works. | FR-46 to FR-54, BR-11 to BR-18 |
| AC-09 | Feedback of 1-5 stars with optional comment, once per resolution, visible to Admins without identity. | FR-55 to FR-58, BR-08 |
| AC-10 | Admins can manage users, departments and categories and grant or revoke the identity permission (only with MANAGE_PERMISSIONS). | FR-59 to FR-66 |
| AC-11 | Reports show correct counts and metrics, export to CSV and contain no identities. | FR-72 to FR-76 |
| AC-12 | All screens work in Arabic (RTL) and English (LTR) and at 360, 768 and 1280 px width. | FR-77, FR-78, NFR-12 to NFR-14 |
| AC-13 | Performance, security and integrity requirements of Section 15 are met in testing. | NFR-01 to NFR-20 |

The ten security tests ST-01 to ST-10 and the test case of every functional requirement are listed in 06_Traceability.
