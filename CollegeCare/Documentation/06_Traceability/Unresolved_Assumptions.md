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
Unresolved Assumptions
:::

::: {custom-style="CoverSmall"}
Assumptions and open decisions - nothing here was silently invented as a final rule
:::

::: {custom-style="CoverSmall"}
Document ID: CC-ASM-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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


# 1. Purpose

The project brief fixes 25 business rules. Everything else that the design needed is listed here as an assumption, with its impact and status. **Needs confirmation / Needs decision / Open** items must be answered by the project owner before or during implementation approval.

# 2. Assumption Register

**Table 2-1 Assumptions**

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


# 3. Observations on the Brief

**Table 3-1 Observations**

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

