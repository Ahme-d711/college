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
Requirements Analysis (Gate 1)
:::

::: {custom-style="CoverSmall"}
Requirements checklist, assumptions and contradictions found in the project brief
:::

::: {custom-style="CoverSmall"}
Document ID: CC-REQ-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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


# 1. Result of the Analysis

The project brief was analyzed completely. It yielded **78 functional requirements**, **20 non-functional requirements**, **27 business rules** (25 final decisions and 2 derived), **19 use cases**, **8 statuses with 14 transitions**, and **25 assumptions** for points the brief leaves open. No contradiction blocks the work; 11 observations were resolved as described below.

**Table 1-1 Functional requirements by group**

| Group | Requirements | Count |
|---------------------------------------------|---------------------------------------------|---------|
| Authentication and Access Control | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08 | 8 |
| Complaint Submission | FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16 | 8 |
| Complaint Tracking (Student) | FR-17, FR-18, FR-19, FR-20 | 4 |
| Notifications | FR-21, FR-22, FR-23, FR-24, FR-25 | 5 |
| Complaint Processing by Admin | FR-26, FR-27, FR-28, FR-29, FR-30, FR-31, FR-32, FR-33 | 8 |
| Complaint Processing by Department Staff | FR-34, FR-35, FR-36, FR-37, FR-38, FR-39, FR-40, FR-41 | 8 |
| Status Lifecycle | FR-42, FR-43, FR-44, FR-45 | 4 |
| Reopening Workflow | FR-46, FR-47, FR-48, FR-49, FR-50, FR-51, FR-52, FR-53, FR-5... | 9 |
| Student Feedback | FR-55, FR-56, FR-57, FR-58 | 4 |
| Administration of Users, Departments and Categories | FR-59, FR-60, FR-61, FR-62, FR-63, FR-64, FR-65, FR-66 | 8 |
| Anonymous Identity Protection | FR-67, FR-68, FR-69, FR-70, FR-71 | 5 |
| Dashboards and Reports | FR-72, FR-73, FR-74, FR-75, FR-76 | 5 |
| User Interface | FR-77, FR-78 | 2 |


# 2. Requirements Checklist

**Table 2-1 Requirements checklist**

| # | Item from the brief | Covered by | Status |
|-----|---------------------------------------------|--------------------------------------|------------|
| 1 | Authentication (University ID + password) | FR-01 to FR-08, BR-01 | Specified |
| 2 | Complaint submission, categories, location, images | FR-09 to FR-16, BR-09, BR-10 | Specified |
| 3 | Anonymous complaints and identity protection | FR-12, FR-14, FR-67 to FR-71, BR-02 to BR-06 | Specified |
| 4 | Tracking, history, notifications | FR-17 to FR-25 | Specified |
| 5 | Assignment and status management | FR-26 to FR-45, BR-19, BR-20, BR-23 | Specified |
| 6 | Internal notes and resolution | FR-38, FR-39, BR-07, BR-19 | Specified |
| 7 | Reopening request, approval, rejection reason, history | FR-46 to FR-54, BR-11 to BR-18 | Specified |
| 8 | Feedback (1-5 stars + comment) | FR-55 to FR-58, BR-08 | Specified |
| 9 | Administration (users, departments, categories) | FR-59 to FR-66 | Specified |
| 10 | Dashboards and reports | FR-72 to FR-76 | Specified |
| 11 | Arabic/English and responsive UI | FR-77, FR-78, NFR-12 to NFR-14 | Specified |
| 12 | Access restrictions: student own, staff department | BR-21, BR-22, FR-20, FR-34, FR-35 | Specified |
| 13 | Excluded scope (grades, exams, registration, attendance, payments, ERP, faculty management) | BR-25, SRS Section 5.2 | Specified |


# 3. Assumptions

**Table 3-1 Assumption register (also in 06_Traceability)**

| ID | Topic | Assumption | Impact if wrong | Status |
|------|--------------|---------------------------------------------|------------------------|-----------|
| A-01 | Notification channel | Notifications are in-app only. No e-mail or SMS service is assumed. If the college requires e-mail or SMS, a Notification Service integration is needed (shown as 'proposed' in the Context Diagram). | Adds an external interface and a delivery-status entity. | Needs confirmation |
| A-02 | Identity source | User accounts are created and managed inside CollegeCare. No integration with a college identity system (SSO/LDAP/student information system) is assumed. Shown as 'proposed' in the Context Diagram. | Changes Authentication Component and user provisioning. | Needs confirmation |
| A-03 | Staff and department | A Staff member belongs to exactly one department. | Would need a many-to-many user-department entity. | Needs confirmation |
| A-04 | Closing complaints | An Admin moves Resolved complaints to Closed manually (T-10). Automatic closing after the reopening window is not adopted in this version. | An auto-close job and a system actor would be added. | Needs decision |
| A-05 | Rejecting complaints | An Admin may reject a complaint in status Submitted or Under Review with a mandatory reason (T-03, T-05). Rejected is final; the Student may submit a new complaint. | Changes the state diagram and FR-31. | Needs confirmation |
| A-06 | Reopening eligibility | The brief says a complaint must be 'eligible' for reopening but does not define eligibility. Adopted: status Resolved or Closed, no pending request, within 14 days after the latest resolution (configurable). Rejected complaints are not eligible. | Changes BR-26, FR-46 and test cases. | Needs confirmation |
| A-07 | Rejection of reopening from Resolved | If a reopening request was made while the complaint was Resolved and the Admin rejects it, the complaint becomes Closed (the brief states 'remains Closed'). | Changes T-14. | Needs confirmation |
| A-08 | Staff and Admin login IDs | The brief defines University ID + password for Students only. Staff and Admin log in with a Staff ID (login ID) and password. | Changes the login screens' labels and user data. | Needs confirmation |
| A-09 | Notification recipients | Besides Students, the system notifies Staff on assignment (FR-22) and Admins on reopening requests (FR-23). | Changes FR-22, FR-23 and notification types. | Needs confirmation |
| A-10 | Password and lockout policy | Minimum 8 characters with a letter and a digit; lock for 15 minutes after 5 failed attempts; session timeout 30 minutes. | Changes FR-03, FR-05, FR-08. | Configurable |
| A-11 | Attachment count | A maximum of 5 images per complaint. The brief fixes format and size but not the count. | Changes FR-11 and storage planning. | Configurable |
| A-12 | Complaint field limits | Title 5-150, description 20-2000, location 3-200 characters. | Changes validation rules. | Configurable |
| A-13 | Identity-permission management | Only an Admin holding MANAGE_PERMISSIONS can grant or revoke VIEW_ANONYMOUS_IDENTITY. The first holder is created during system installation. The brief does not say who manages this permission. | Changes FR-65 and installation procedure. | Needs decision |
| A-14 | Audit log review | No screen for reading the audit log is required by the brief and none is designed in this version. Audit records are protected from change (FR-71) and can be inspected by the system owner at database level. | A screen and a use case would be added. | Needs decision |
| A-15 | Staff view of non-anonymous submitters | Staff see the name and ID of the submitter of a non-anonymous complaint, since they may need to contact the Student. | Changes FR-35. | Needs confirmation |
| A-16 | Student-visible history | History shows the acting role (Student, Department, Admin) and not individual Staff names. Rejection and reopening reasons are student-visible; internal remarks belong in progress notes. | Changes FR-19. | Needs confirmation |
| A-17 | Category default department | Each category has a default department used only as a pre-selected suggestion; the Admin makes the final assignment. | Optional attribute; may be removed. | Needs confirmation |
| A-18 | Complaint editing | Students cannot edit or delete submitted complaints (FR-16). | Would add an edit workflow and history. | Needs confirmation |
| A-19 | Resolution per cycle | Each resolution is stored as its own record (entity ComplaintResolutions, not listed in the brief) so that repeated reopening keeps every resolution and each resolution can receive one feedback. | Entity can be merged into ComplaintHistory if unwanted. | Design decision |
| A-20 | Feedback timing | Feedback is allowed when the complaint is Resolved or Closed, once per resolution. | Changes FR-55, FR-56. | Needs confirmation |
| A-21 | Reports | Reports are shown on screen and exportable as CSV; PDF export is not required. | Changes FR-74. | Needs confirmation |
| A-22 | Data retention | Complaint data is kept indefinitely during the project; a legal retention and deletion policy is not defined. | Would add archiving and deletion procedures. | Open |
| A-23 | Languages for content | Interface text is bilingual. Complaint content is stored as entered by the Student and is not translated. | Would add translation features. | Needs confirmation |
| A-24 | Single college | The system serves one college (no multi-tenant structure). | Would add a tenant dimension to all entities. | Needs confirmation |
| A-25 | Supporting screen | A Change Password dialog (SUP-01) is added to the 28 required screens because FR-08 needs it. | Remove FR-08 and SUP-01 if temporary passwords are not used. | Design decision |


# 4. Possible Contradictions and Gaps

**Table 4-1 Observations on the brief**

| ID | Observation | Resolution |
|-------|---------------------------------------------------|------------------------------------------|
| O-01 | Part 3, step 3 says a complaint 'becomes Resolved or Closed' but does not say who closes it. | Resolved: Admin closes (T-10) - see A-04. |
| O-02 | Reopening may be requested from Resolved or Closed, but a rejected request 'remains Closed'. | Resolved: rejection always results in Closed - see A-07. |
| O-03 | Part 4 lists the status Rejected without saying who rejects a complaint or from which statuses. | Resolved: Admin, from Submitted or Under Review - see A-05. |
| O-04 | Part 2 gives all three roles a Login but only defines University ID + password. | Resolved: Staff/Admin use a Staff ID - see A-08. |
| O-05 | 'Admin can view all complaints' and 'only a permitted Admin can see anonymous identities' must both hold. | Resolved: Admins see all complaints; the submitter of an anonymous complaint is masked (FR-27, FR-70). |
| O-06 | Students must see their own anonymous complaints, but the identity link must be protected from Staff. | Resolved: separate ComplaintSubmitters structure (FR-14); Student-side queries use the link, staff-facing queries never do. |
| O-07 | The history of an anonymous complaint could reveal the submitter through the 'user responsible' of the first entry. | Resolved: the submitter is displayed as 'Anonymous' in all staff-facing and non-permitted Admin views (FR-70). |
| O-08 | The professor's list has 8 UML diagrams, including Use Case Diagram which also is Phase 2 deliverable. | Resolved: one single Use Case Diagram file, copied byte-identical into both folders. |
| O-09 | Part 8 lists entities without a place for resolution details, which are mandatory (BR-19) and repeat with reopening. | Resolved: entity ComplaintResolutions added - see A-19. |
| O-10 | Part 12 lists PDF only for SRS and Use Cases but Part 11 asks for editable sources everywhere. | Resolved: each document is provided as Markdown (editable source), DOCX and PDF. |
| O-11 | The brief asks for PlantUML, Mermaid, draw.io or other editable formats. PlantUML is not installed in this environment. | Resolved: diagrams are authored in Mermaid and Graphviz DOT (both editable text) and rendered to SVG and PNG. |


# 5. Genuinely Unresolved Questions

These questions need the project owner's decision; the documents use the assumption shown, so work is not blocked.

**Table 5-1 Open questions**

| ID | Question | Assumption used |
|------------|--------------------------------------------------------|--------------------------------|
| A-01 / A-02 | Are e-mail/SMS notifications or a college identity system (SSO) required? | No; in-app notifications and local accounts |
| A-04 | Should Resolved complaints close automatically after the reopening window? | No; Admin closes manually |
| A-06 | How is 'eligible for reopening' defined (time window)? | Resolved or Closed, within 14 days after resolution |
| A-13 | Who grants the identity-access permission? | Admin holding MANAGE_PERMISSIONS |
| A-14 | Is a screen to read the audit log required? | No; audit protected and readable by the system owner |
| A-22 | How long must data be retained? | Not defined; kept indefinitely |

