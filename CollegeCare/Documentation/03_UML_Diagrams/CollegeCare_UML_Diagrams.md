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
UML Diagrams
:::

::: {custom-style="CoverSmall"}
Context, Component, Class, Sequence, Activity, State, Use Case and Dependency diagrams
:::

::: {custom-style="CoverSmall"}
Document ID: CC-UML-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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

This document contains the eight UML diagrams required by the course. Each diagram is a real model with an editable text source (Mermaid or Graphviz DOT or SVG) in the folder of the diagram, plus rendered SVG and PNG files. All diagrams are consistent with the SRS (CC-SRS-01), the Use Case document (CC-UC-01) and the Database Design (CC-DB-01).

**Table 1-1 Required UML diagrams**

| No. | Diagram | Editable source | Notation |
|--------|-----------------------|----------------------------------------------|-----------------------|
| 1 | Context Diagram | Context_Diagram/Context_Diagram.dot | Graphviz DOT |
| 2 | Component Diagram | Component_Diagram/Component_Diagram.dot | Graphviz DOT |
| 3 | Class Diagram | Class_Diagram/Class_Diagram.mmd | Mermaid classDiagram |
| 4 | Sequence Diagrams (7) | Sequence_Diagrams/SD-01 ... SD-07 (.mmd) | Mermaid sequenceDiagram |
| 5 | Activity Diagram | Activity_Diagram/Activity_Diagram.mmd | Mermaid flowchart with partitions |
| 6 | State Diagram | State_Diagram/State_Diagram.mmd | Mermaid stateDiagram-v2 |
| 7 | Use Case Diagram | Use_Case_Diagram/Use_Case_Diagram.svg | SVG (identical to 02_Use_Cases) |
| 8 | Dependency Diagram | Dependency_Diagram/Dependency_Diagram.dot | Graphviz DOT |

PlantUML is not installed in the authoring environment, so Mermaid, Graphviz and SVG are used; all are plain-text or XML sources that can be edited and re-rendered (and imported into draw.io).

# 2. Context Diagram

![Figure 2-1 Context diagram](Context_Diagram/Context_Diagram.png){width=60%}

CollegeCare is shown as one system (P0). **Confirmed** external entities (solid): Student, Department Staff, Admin. **Proposed** external entities (dashed, assumptions A-01 and A-02): Notification Service (e-mail/SMS) and College Identity Source (SSO/student records). They are not required in this version because notifications are in-app and accounts are managed inside the system. The labels show the information exchanged; the anonymous submitter's identity flows only to an Admin who holds the dedicated permission.

# 3. Component Diagram

![Figure 3-1 Component diagram](Component_Diagram/Component_Diagram.png){width=90%}

**Table 3-1 Components**

| Component | Responsibility | Provided interface |
|---------------------------|-----------------------------------------------------|--------------------|
| Student / Staff / Admin Interface | Role-specific screens, bilingual and responsive | - |
| Authentication Component | Login, logout, lockout, session, password change | IAuth |
| Complaint Management Component | Submission, lifecycle and transition guard, assignment, notes, resolution, reopening, feedback, dashboards | IComplaint |
| User Management Component | Users, roles, permission grants | IUser, IUserLookup |
| Department Management Component | Departments and categories | IDepartment, IDepartmentLookup |
| Notification Component | Create and list in-app notifications | INotification, INotify |
| File Management Component | Validate, clean and store images; serve them after authorization | IFile |
| Reporting Component | Aggregated reports and CSV export | IReport |
| Audit and Security Component | Authorization decisions, identity protection, audit log | IAuthorize, IAudit |
| Database Component | Relational persistence | IRepository |

Dependencies point from the user of an interface to its provider. There are no circular dependencies between application components.

# 4. Class Diagram

![Figure 4-1 Domain class diagram](Class_Diagram/Class_Diagram.png){width=95%}

**Design notes.**

- **Inheritance** is used once: User is abstract and Student, DepartmentStaff and Admin specialize it, because they differ in associations and operations (a Staff member belongs to a department, an Admin assigns and decides, a Student submits). The database stores them in one Users table with a role.
- **Composition** is used for parts that cannot exist without the complaint: Attachment, ComplaintHistory, ComplaintAssignment, ProgressNote, ComplaintResolution and ReopeningRequest.
- **ComplaintSubmitter** (stereotype restricted) isolates the identity link; there is no Student-to-Complaint attribute inside Complaint.
- **Permission.isDedicated** and the direct User-Permission association model the dedicated VIEW_ANONYMOUS_IDENTITY permission.
- Multiplicities match the ERD: for example Complaint 1 to 0..5 Attachment, ComplaintResolution 1 to 0..1 Feedback.
- Enumerations: ComplaintStatus (8 statuses), ReopeningStatus (Pending, Approved, Rejected), UserStatus (Active, Inactive), AuditOutcome (Success, Denied, Failure).

# 5. Sequence Diagrams

Seven sequence diagrams cover the required workflows.

**Table 5-1 Sequence diagrams**

| ID | Workflow | Requirements | Validation steps shown |
|-------|----------------------|-------------------|----------------------------------------------------|
| SD-01 | Student Login | FR-01 to FR-05 | Validation of fields, generic failure message, lockout counter, audit of success and failure. |
| SD-02 | Submit Anonymous Complaint | FR-09 to FR-15 | Authorization, field and file validation (type, content, size, count), metadata stripping, one transaction that also stores the restricted submitter link. |
| SD-03 | Assign Complaint | FR-22, FR-29 to FR-33, FR-41 | Transition guard (Under Review to Assigned), single current assignment, notifications to Student and department Staff. Reassignment uses the same flow. |
| SD-04 | Update Complaint Status | FR-36 to FR-40, FR-42 to FR-44 | Department ownership check, transition guard, mandatory resolution details for Resolved, history record, notification. |
| SD-05 | Request Complaint Reopening | FR-46 to FR-49 | Ownership, eligibility (status, window, no pending request), reason validation, unique-pending constraint under concurrency, Admin notification. |
| SD-06 | Admin Approves or Rejects Reopening | FR-50 to FR-53, FR-45 | Request locked and must be Pending; approve gives Under Review; reject needs a reason and gives Closed; student notified. |
| SD-07 | Submit Feedback | FR-55 to FR-57 | Ownership, status, rating range, one feedback per resolution. |


## 5.1 SD-01 Student Login

![Figure 5-1 Student Login](Sequence_Diagrams/SD-01_Student_Login.png){width=45%}

## 5.2 SD-02 Submit Anonymous Complaint

![Figure 5-2 Submit Anonymous Complaint](Sequence_Diagrams/SD-02_Submit_Anonymous_Complaint.png){width=45%}

## 5.3 SD-03 Assign Complaint

![Figure 5-3 Assign Complaint](Sequence_Diagrams/SD-03_Assign_Complaint.png){width=45%}

## 5.4 SD-04 Update Complaint Status

![Figure 5-4 Update Complaint Status](Sequence_Diagrams/SD-04_Update_Complaint_Status.png){width=45%}

## 5.5 SD-05 Request Complaint Reopening

![Figure 5-5 Request Complaint Reopening](Sequence_Diagrams/SD-05_Request_Reopening.png){width=45%}

## 5.6 SD-06 Admin Approves or Rejects Reopening

![Figure 5-6 Admin Approves or Rejects Reopening](Sequence_Diagrams/SD-06_Admin_Decides_Reopening.png){width=45%}

## 5.7 SD-07 Submit Feedback

![Figure 5-7 Submit Feedback](Sequence_Diagrams/SD-07_Submit_Feedback.png){width=45%}

# 6. Activity Diagram

![Figure 6-1 Complaint lifecycle activity diagram](Activity_Diagram/Activity_Diagram.png){width=30%}

The diagram shows start, submission with optional anonymity, validation with loop back, storage, Admin review with the decision *valid / rejected*, assignment, department processing with the decision *solved / wrong department / still working*, resolution, student notification, feedback or the reopening branch (eligibility decision, Admin decision with approval back to assignment and rejection to Closed) and the end conditions (Rejected, Closed).

# 7. State Diagram

![Figure 7-1 Complaint state machine](State_Diagram/State_Diagram.png){width=60%}

**Table 7-1 Transitions drawn in the state diagram (same as SRS Table 17-2)**

| ID | From | To | Actor | Guard | Mandatory data |
|------|------------|------------|-----------------|------------------------------|-----------------------|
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

The reopening workflow is the part Resolved/Closed to Reopening Requested to Under Review (approved) or Closed (rejected). The note on *Rejected* reminds that complaint rejection is final and different from reopening rejection.

# 8. Use Case Diagram

![Figure 8-1 Use Case Diagram (identical to the file in 02_Use_Cases)](Use_Case_Diagram/Use_Case_Diagram.png){width=60%}

The 19 use cases are specified in the document Use_Case_Descriptions (CC-UC-01).

# 9. Dependency Diagram

![Figure 9-1 Package dependency diagram](Dependency_Diagram/Dependency_Diagram.png){width=100%}

**Direction of dependencies.** An arrow A to B means *A depends on B*. Presentation depends on Application and on Authentication and Security (session guard). Application depends on Domain and uses the supporting modules (Authentication and Security, Notification Management, File Management, Reporting, Audit Logging). All supporting modules depend only on Domain (and Authentication and Security also on Audit Logging). The Persistence Layer implements repository interfaces defined in the Domain Layer, so Persistence depends on Domain (dependency inversion) and Domain depends on nothing.

**No circular dependencies.** The graph is acyclic: Presentation, then Application, then {Authentication and Security, Notification, File, Reporting}, then Audit Logging, then Domain. Persistence points to Domain only and is connected to the others at start-up (composition root).

# 10. Consistency Review

**Table 10-1 Consistency checks**

| Check | Result |
|--------------------------------------------------------------|--------------------------------------|
| Eight required diagrams present; no diagram substituted | Yes |
| Use Case Diagram identical in 02_Use_Cases and 03_UML_Diagrams | Yes (byte-identical files) |
| Status names and transitions equal in SRS, Use Cases, State Diagram, Activity Diagram and Sequence Diagrams | Yes (T-01 to T-14) |
| Classes equal entities of the ERD (names, attributes, multiplicities) | Yes; ComplaintSubmitter and ComplaintResolution included in both |
| Components match the 12 components of the brief | Yes (3 interfaces, 8 components, Database) |
| Anonymous identity path shown only in SD-02 and UC-18 | Yes |

