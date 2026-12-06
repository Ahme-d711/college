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
Use Case Analysis
:::

::: {custom-style="CoverSmall"}
Use Case Diagram and 19 Detailed Use Case Specifications
:::

::: {custom-style="CoverSmall"}
Document ID: CC-UC-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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

This document contains the Use Case Diagram of CollegeCare and the detailed specification of its 19 use cases. It is consistent with the SRS (CC-SRS-01): every use case lists the functional requirements (FR) and business rules (BR) it realizes, and every functional requirement is realized by at least one use case (see the Requirements Traceability Matrix).

## 1.1 Actors

**Table 1-1 Actors**

| Actor | Type | Description |
|-----------------|-----------------|-------------------------------------------------------------------|
| Student | Primary | Submits and tracks complaints, requests reopening, gives feedback. |
| Department Staff | Primary (internal) | Processes complaints assigned to the own department. |
| Admin | Primary (internal) | Routes complaints, decides reopening, manages system data, reads reports. Use case UC-18 additionally requires the permission VIEW_ANONYMOUS_IDENTITY. |

Notification delivery and auditing are performed by the system itself (the Notification and Audit and Security components) and are therefore not actors. A Notification Service and an Identity Source are proposed external systems (assumptions A-01, A-02) and are not part of this diagram.

# 2. Use Case Diagram

![Figure 2-1 CollegeCare Use Case Diagram](Use_Case_Diagram/Use_Case_Diagram.png){width=80%}

Editable source: Use_Case_Diagram/Use_Case_Diagram.svg (editable in draw.io, Inkscape or any text editor). The identical diagram is also in 03_UML_Diagrams/Use_Case_Diagram.

## 2.1 Relationships used and why

**Table 2-1 Include and extend relationships**

| Relationship | Justification |
|------------------------------------------|----------------------------------------------------------|
| UC-03 Choose Anonymous Submission **extends** UC-02 Submit Complaint | Optional behaviour that happens only when the Student chooses anonymity; UC-02 is complete without it. |
| UC-12 Record Complaint Resolution **extends** UC-10 Update Complaint Status [new status = Resolved] | Resolution details are needed only for the transition to Resolved (BR-19); other status updates do not need them. |
| UC-17 Approve / Reject Reopening **includes** UC-16 Review Reopening Request | A decision always requires the review of the request. |
| Login is not drawn as an «include» in every use case | It is a precondition of all other use cases ('the user is logged in'); drawing 18 include arrows would only decorate the diagram. UC-01 is associated with all three actors. |

Actors are not generalized: Student, Department Staff and Admin have different permissions and no one is a specialization of another (an Admin cannot do the Student's use cases).

# 3. Use Case Catalogue

**Table 3-1 Use case catalogue**

| ID | Use case | Primary actor | Screens | Functional requirements |
|-------|-----------------------|-----------------|-----------------|-----------------------------------|
| UC-01 | Login / Logout | Student, Department Staff, Admin | STU-01, STF-01, ADM-01, SUP-01 | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-77, FR-78 |
| UC-02 | Submit Complaint | Student | STU-03, STU-02 | FR-09, FR-10, FR-11, FR-13, FR-15, FR-16 |
| UC-03 | Choose Anonymous Submission | Student | STU-03 | FR-12, FR-14, FR-15, FR-70 |
| UC-04 | View Own Complaints and Track History | Student | STU-02, STU-04, STU-05, STU-06 | FR-17, FR-18, FR-19, FR-20, FR-38, FR-43, FR-76 |
| UC-05 | Receive Notifications | Student | STU-07, STU-02 | FR-21, FR-24, FR-25 |
| UC-06 | Request Complaint Reopening | Student | STU-05, STU-08 | FR-20, FR-23, FR-46, FR-47, FR-48, FR-49, FR-54 |
| UC-07 | Submit Feedback | Student | STU-09, STU-05 | FR-20, FR-55, FR-56, FR-57 |
| UC-08 | View Assigned Complaints | Department Staff | STF-02, STF-03 | FR-34, FR-41, FR-76 |
| UC-09 | Review Complaint | Department Staff | STF-04 | FR-35, FR-70 |
| UC-10 | Update Complaint Status | Department Staff | STF-05 | FR-36, FR-37, FR-40, FR-42, FR-43, FR-44 |
| UC-11 | Add Internal Progress Note | Department Staff | STF-06, STF-04 | FR-39 |
| UC-12 | Record Complaint Resolution | Department Staff | STF-07 | FR-37, FR-38 |
| UC-13 | Assign / Reassign Complaint | Admin | ADM-03, ADM-04, ADM-05 | FR-22, FR-26, FR-27, FR-28, FR-29, FR-30, FR-31, FR-32, FR-33, FR-41, FR-42, FR-43, FR-44, FR-45 |
| UC-14 | Manage Users | Admin | ADM-06 | FR-07, FR-59, FR-60, FR-61, FR-62, FR-65, FR-66 |
| UC-15 | Manage Departments and Categories | Admin | ADM-07, ADM-08 | FR-63, FR-64 |
| UC-16 | Review Reopening Request | Admin | ADM-09, ADM-02 | FR-23, FR-27, FR-50 |
| UC-17 | Approve / Reject Reopening | Admin | ADM-09 | FR-42, FR-44, FR-45, FR-51, FR-52, FR-53, FR-54 |
| UC-18 | View Anonymous Submitter Identity | Admin (with VIEW_ANONYMOUS_IDENTITY) | ADM-12, ADM-04 | FR-14, FR-65, FR-67, FR-68, FR-69, FR-71 |
| UC-19 | Generate Reports | Admin | ADM-10, ADM-11, ADM-02 | FR-58, FR-70, FR-72, FR-73, FR-74, FR-75, FR-76 |


# 4. Actor Permission Verification

Each use case is permitted only for the actors marked *Yes*. The matrix was checked against the SRS access matrix (SRS Table 19-1) and the transition table (SRS Table 17-2).

**Table 4-1 Actor permissions per use case**

| Use case | Student | Dept. Staff | Admin |
|------------------------------------------|-----------------|-----------------|-------------------------|
| UC-01 Login / Logout | Yes | Yes | Yes |
| UC-02 Submit Complaint | Yes | - | - |
| UC-03 Choose Anonymous Submission | Yes | - | - |
| UC-04 View Own Complaints and Track History | Yes | - | - |
| UC-05 Receive Notifications | Yes | - | - |
| UC-06 Request Complaint Reopening | Yes | - | - |
| UC-07 Submit Feedback | Yes | - | - |
| UC-08 View Assigned Complaints | - | Yes | - |
| UC-09 Review Complaint | - | Yes | - |
| UC-10 Update Complaint Status | - | Yes | - |
| UC-11 Add Internal Progress Note | - | Yes | - |
| UC-12 Record Complaint Resolution | - | Yes | - |
| UC-13 Assign / Reassign Complaint | - | - | Yes |
| UC-14 Manage Users | - | - | Yes |
| UC-15 Manage Departments and Categories | - | - | Yes |
| UC-16 Review Reopening Request | - | - | Yes |
| UC-17 Approve / Reject Reopening | - | - | Yes |
| UC-18 View Anonymous Submitter Identity | - | - | Yes (only with VIEW_ANONYMOUS_IDENTITY) |
| UC-19 Generate Reports | - | - | Yes |

**Checks performed:** (1) Only Students perform submission, reopening request and feedback (BR-11, BR-08). (2) Only Staff of the assigned department update status to In Progress and Resolved and write notes (T-06, T-09, BR-07). (3) Only Admins assign, reject, close and decide reopening (BR-12, T-02..T-05, T-07, T-08, T-10, T-13, T-14). (4) UC-18 is limited to Admins with the dedicated permission, and denied attempts by every other user are audited (BR-04, BR-05, BR-06).

# 5. Detailed Use Case Specifications

## UC-01 Login / Logout

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-01 |
| Use Case Name | Login / Logout |
| Primary Actor | Student, Department Staff, Admin |
| Secondary Actors | None |
| Description | A user signs in with a login ID and password to enter the area that matches their role, and signs out to end the session. Students use their University ID as login ID; Staff and Admin use their Staff ID (A-08). |
| Trigger | The user opens the CollegeCare login page, or chooses 'Log out'. |
| Related UC relations | None |
| Business Rules | BR-01, BR-20, NFR-05 |
| Requirements | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-77, FR-78 |
| Screens | STU-01, STF-01, ADM-01, SUP-01 |


**Preconditions**

- The user has an active account.
- The account is not locked.

**Main Success Flow**

1. The user enters login ID and password and submits.
2. The system validates that both fields are filled.
3. The system finds the account, checks that it is Active and not locked, and verifies the password hash.
4. The system resets the failed-attempt counter, writes a LOGIN_SUCCESS audit record and creates a session.
5. If the account carries a temporary password the system opens the Change Password dialog first (FR-08).
6. The system opens the dashboard that matches the user's role.
7. Logout: the user chooses 'Log out'; the system invalidates the session and returns to the login page.

**Alternative Flows**

- A1. Language switch: the user changes the interface language before login; the page re-renders in Arabic (RTL) or English (LTR) and the choice is remembered.
- A2. Session timeout: after 30 minutes of inactivity the system ends the session and shows the login page with a timeout message.

**Exception Flows**

- E1. Empty field: the system shows 'required' beside the field; no authentication is attempted.
- E2. Wrong credentials: the system shows one generic message, increments the counter and writes a LOGIN_FAILURE audit record.
- E3. Fifth consecutive failure: the account is locked for 15 minutes; the system shows the lock message even for a correct password.
- E4. Inactive account: the system refuses login with the generic message.

**Postconditions**

- Success: an authenticated session exists and a LOGIN_SUCCESS audit record is stored.
- Logout: no valid session exists.
- Failure: no session is created and the failure is recorded.


## UC-02 Submit Complaint

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-02 |
| Use Case Name | Submit Complaint |
| Primary Actor | Student |
| Secondary Actors | None |
| Description | A Student reports a problem about college maintenance, facilities or student services by choosing a category, describing the problem and its location, and optionally attaching images. |
| Trigger | The Student chooses 'Submit Complaint'. |
| Related UC relations | None |
| Business Rules | BR-09, BR-10, BR-21, BR-25 |
| Requirements | FR-09, FR-10, FR-11, FR-13, FR-15, FR-16 |
| Screens | STU-03, STU-02 |


**Preconditions**

- The Student is logged in.
- At least one category is active.

**Main Success Flow**

1. The system shows the form with the list of active categories.
2. The Student selects a category and enters title, description and location.
3. The Student optionally attaches up to 5 images (JPG, JPEG, PNG, at most 5 MB each) and optionally chooses anonymous submission (UC-03).
4. The Student presses 'Submit'.
5. The system validates all fields and every file (extension, content signature, size, count).
6. The system removes metadata from the images and stores the files.
7. In one transaction the system creates the complaint with a unique number and status Submitted, stores the submitter link, creates the first history record and a confirmation notification.
8. The system shows the confirmation with the complaint number and a link to the complaint.

**Alternative Flows**

- A1. Save nothing: the Student cancels; no data is stored.
- A2. No attachment: the complaint is submitted without images.

**Exception Flows**

- E1. Mandatory field missing or too long/short: errors are shown beside the fields, data is kept, nothing is stored.
- E2. Invalid file (wrong type, content not an image, over 5 MB, more than 5 files): the file is refused with the reason; the rest of the form is kept.
- E3. Storage failure: the transaction is rolled back, the Student sees an error and no partial complaint exists.
- E4. Session expired: the Student is sent to login (UC-01) and the entered data is not saved.

**Postconditions**

- A complaint with status Submitted exists, linked to the Student, with its attachments and history record.
- The Student has a confirmation notification.


## UC-03 Choose Anonymous Submission

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-03 |
| Use Case Name | Choose Anonymous Submission |
| Primary Actor | Student |
| Secondary Actors | None |
| Description | While submitting a complaint the Student chooses to hide their identity from Department Staff and from Admins who lack the dedicated permission. The system retains the identity securely. |
| Trigger | The Student ticks 'Submit anonymously'. |
| Related UC relations | Extends UC-02 (optional behavior). |
| Business Rules | BR-02, BR-03, BR-04, BR-05 |
| Requirements | FR-12, FR-14, FR-15, FR-70 |
| Screens | STU-03 |


**Preconditions**

- The Student is on the Submit Complaint form (UC-02).

**Main Success Flow**

1. The system shows an explanation: Staff never see the identity; only Admins with a special permission can, and every access is logged.
2. The Student confirms the option and completes UC-02.
3. The system stores the complaint with isAnonymous = true and stores the submitter link only in the restricted ComplaintSubmitters structure.
4. From now on all staff-facing and non-permitted Admin-facing views display the submitter as 'Anonymous'.
5. The Student continues to see the complaint in their own list.

**Alternative Flows**

- A1. The Student unticks the option before submission; the complaint is submitted as named.

**Exception Flows**

- E1. Storage of the restricted link fails: the whole submission is rolled back (no anonymous complaint without a secured link).

**Postconditions**

- The complaint is flagged anonymous and its identity link is stored securely.
- No staff-facing data structure contains the identity.


## UC-04 View Own Complaints and Track History

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-04 |
| Use Case Name | View Own Complaints and Track History |
| Primary Actor | Student |
| Secondary Actors | None |
| Description | A Student views the list of their complaints, opens one to see its details and current status, and reads its chronological history. |
| Trigger | The Student opens 'My Complaints' or a complaint link from the dashboard or a notification. |
| Related UC relations | None |
| Business Rules | BR-21, BR-23, BR-07 |
| Requirements | FR-17, FR-18, FR-19, FR-20, FR-38, FR-43, FR-76 |
| Screens | STU-02, STU-04, STU-05, STU-06 |


**Preconditions**

- The Student is logged in.

**Main Success Flow**

1. The system lists only the Student's own complaints (including anonymous ones), newest first.
2. The Student optionally filters by status.
3. The Student opens a complaint.
4. The system shows data, attachments, status, assigned department name, resolution summary (if any) and rejection reason (if any).
5. The Student opens 'History'.
6. The system shows each change with previous status, new status, date and time, acting role and student-visible reason.

**Alternative Flows**

- A1. No complaints: the system shows an empty-state message with a button to submit a complaint.
- A2. The Student opens the complaint from a notification: the same flow starts at step 3.

**Exception Flows**

- E1. The Student requests a complaint of another Student (altered link): access denied, nothing disclosed (BR-21).
- E2. Data cannot be loaded: an error message with retry is shown.

**Postconditions**

- No data is changed. The related notification is marked as read when opened.


## UC-05 Receive Notifications

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-05 |
| Use Case Name | Receive Notifications |
| Primary Actor | Student |
| Secondary Actors | System |
| Description | The system informs the Student, inside the application, about every status change of their complaints and about reopening decisions; the Student reads and manages these notifications. (The same notification center serves Staff and Admin for FR-22 and FR-23.) |
| Trigger | A status change or reopening decision occurs, or the Student opens the notification center. |
| Related UC relations | None |
| Business Rules | BR-23, BR-07 |
| Requirements | FR-21, FR-24, FR-25 |
| Screens | STU-07, STU-02 |


**Preconditions**

- The Student is logged in.

**Main Success Flow**

1. An event occurs (for example Assigned, In Progress, Resolved, Rejected, reopening approved or rejected).
2. The system creates a notification for the Student in the same transaction as the event.
3. The next page shows the unread counter.
4. The Student opens the notification center; the system lists notifications newest first.
5. The Student selects a notification; the system marks it read and opens the related complaint.

**Alternative Flows**

- A1. Mark all as read: the Student uses 'Mark all as read'; the counter becomes zero.

**Exception Flows**

- E1. The related complaint no longer accessible to the Student: the system shows access denied, the notification remains readable.

**Postconditions**

- Notifications exist for the events; read flags are updated.


## UC-06 Request Complaint Reopening

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-06 |
| Use Case Name | Request Complaint Reopening |
| Primary Actor | Student |
| Secondary Actors | Admin (receives notification) |
| Description | A Student who is not satisfied with the result asks to reopen a Resolved or Closed complaint and explains why. The request waits for an Admin decision. |
| Trigger | The Student chooses 'Request Reopening' on the complaint details page. |
| Related UC relations | None |
| Business Rules | BR-11, BR-16, BR-17, BR-18, BR-21, BR-26 |
| Requirements | FR-20, FR-23, FR-46, FR-47, FR-48, FR-49, FR-54 |
| Screens | STU-05, STU-08 |


**Preconditions**

- The Student is logged in and owns the complaint.
- The complaint is Resolved or Closed.
- No pending request exists for it.
- The request is within 14 days after the latest resolution (BR-26).

**Main Success Flow**

1. The system checks eligibility and shows the reopening form with the complaint summary.
2. The Student enters the reason (10-1000 characters) and submits.
3. The system re-checks eligibility and that no pending request exists.
4. In one transaction the system creates a Pending reopening request, changes the complaint status to Reopening Requested, writes the history record and notifies all active Admins.
5. The system shows a confirmation.

**Alternative Flows**

- A1. The Student cancels; nothing is stored.

**Exception Flows**

- E1. Not eligible (wrong status, window expired, Rejected complaint): the button is hidden or the request is refused with the reason.
- E2. A pending request already exists (including a simultaneous submission): the request is refused (BR-18).
- E3. Reason missing or shorter than 10 characters: error shown, nothing stored.
- E4. The complaint belongs to another Student: access denied.

**Postconditions**

- A Pending request exists; the complaint is Reopening Requested; Admins are notified.


## UC-07 Submit Feedback

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-07 |
| Use Case Name | Submit Feedback |
| Primary Actor | Student |
| Secondary Actors | None |
| Description | A Student rates the handling of a Resolved or Closed complaint with 1-5 stars and an optional comment. |
| Trigger | The Student chooses 'Give Feedback' on the complaint details page. |
| Related UC relations | None |
| Business Rules | BR-08, BR-21 |
| Requirements | FR-20, FR-55, FR-56, FR-57 |
| Screens | STU-09, STU-05 |


**Preconditions**

- The Student is logged in and owns the complaint.
- The complaint is Resolved or Closed.
- The latest resolution has no feedback yet.

**Main Success Flow**

1. The system shows the feedback form with the latest resolution summary.
2. The Student selects 1-5 stars and optionally writes a comment (up to 1000 characters).
3. The Student submits.
4. The system validates the rating and ownership, stores the feedback linked to the latest resolution and shows a thank-you message.
5. The 'Give Feedback' action is replaced by the submitted rating (read-only).

**Alternative Flows**

- A1. The Student closes the form without submitting; nothing is stored.

**Exception Flows**

- E1. No rating selected: error shown.
- E2. Feedback already exists for this resolution: refused; the stored feedback is displayed.
- E3. The complaint is not Resolved/Closed or not owned: refused.

**Postconditions**

- One feedback record exists for the resolution.


## UC-08 View Assigned Complaints

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-08 |
| Use Case Name | View Assigned Complaints |
| Primary Actor | Department Staff |
| Secondary Actors | None |
| Description | A Staff member views the complaints currently assigned to their own department. |
| Trigger | The Staff member opens the dashboard or 'Assigned Complaints'. |
| Related UC relations | None |
| Business Rules | BR-22, BR-04 |
| Requirements | FR-34, FR-41, FR-76 |
| Screens | STF-02, STF-03 |


**Preconditions**

- The Staff member is logged in and belongs to an active department.

**Main Success Flow**

1. The system lists complaints whose current assignment is the Staff member's department.
2. The Staff member filters by status (Assigned, In Progress, Resolved) or searches by complaint number.
3. The Staff member opens a complaint (UC-09).

**Alternative Flows**

- A1. No assigned complaints: an empty-state message is shown.

**Exception Flows**

- E1. The Staff member requests a complaint of another department: access denied (BR-22).

**Postconditions**

- No data is changed.


## UC-09 Review Complaint

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-09 |
| Use Case Name | Review Complaint |
| Primary Actor | Department Staff |
| Secondary Actors | None |
| Description | A Staff member reads the details of an assigned complaint, its attachments, its history and the internal notes. |
| Trigger | The Staff member selects a complaint from the list. |
| Related UC relations | None |
| Business Rules | BR-04, BR-07, BR-22 |
| Requirements | FR-35, FR-70 |
| Screens | STF-04 |


**Preconditions**

- The Staff member is logged in.
- The complaint is currently assigned to the Staff member's department.

**Main Success Flow**

1. The system shows title, description, category, location, status, attachments, history and internal progress notes.
2. If the complaint is not anonymous the system shows the submitter's name and ID; if it is anonymous the system shows 'Anonymous' and returns no submitter data.
3. The Staff member enlarges an attachment image if needed.
4. The Staff member continues with UC-10 or UC-11.

**Alternative Flows**

- A1. The complaint was reassigned while the Staff member was viewing: the next request is denied and the Staff member returns to the list.

**Exception Flows**

- E1. Attachment cannot be loaded: a placeholder with retry is shown.
- E2. Access to a complaint outside the department: denied.

**Postconditions**

- No data is changed.


## UC-10 Update Complaint Status

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-10 |
| Use Case Name | Update Complaint Status |
| Primary Actor | Department Staff |
| Secondary Actors | None |
| Description | A Staff member moves an assigned complaint along its allowed path: Assigned to In Progress and In Progress to Resolved. |
| Trigger | The Staff member chooses 'Update Status' on a complaint. |
| Related UC relations | UC-12 extends this use case when the new status is Resolved. |
| Business Rules | BR-19, BR-20, BR-22, BR-23 |
| Requirements | FR-36, FR-37, FR-40, FR-42, FR-43, FR-44 |
| Screens | STF-05 |


**Preconditions**

- The Staff member is logged in.
- The complaint is assigned to the Staff member's department and is Assigned or In Progress.

**Main Success Flow**

1. The system offers only the next valid status.
2. The Staff member selects the status and optionally adds a student-visible detail text.
3. For In Progress the Staff member confirms.
4. The system validates the transition (T-06 or T-09) and the role.
5. In one transaction the system changes the status, writes the history record and notifies the Student.
6. The system shows the new status.

**Alternative Flows**

- A1. The Staff member selects Resolved: UC-12 is started to capture the resolution details before the change.

**Exception Flows**

- E1. Transition not allowed (for example Assigned to Resolved, or any change of a Closed complaint): refused, status unchanged (BR-20).
- E2. The complaint was changed by someone else meanwhile: the system reloads the current status and asks again.
- E3. The complaint is no longer assigned to the department: denied.

**Postconditions**

- The status is changed and one history record and one notification exist.


## UC-11 Add Internal Progress Note

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-11 |
| Use Case Name | Add Internal Progress Note |
| Primary Actor | Department Staff |
| Secondary Actors | None |
| Description | A Staff member records a progress note that only Staff of the department and Admins can read. |
| Trigger | The Staff member chooses 'Add Note'. |
| Related UC relations | None |
| Business Rules | BR-07, BR-22 |
| Requirements | FR-39 |
| Screens | STF-06, STF-04 |


**Preconditions**

- The Staff member is logged in.
- The complaint is assigned to the Staff member's department and is Assigned or In Progress.

**Main Success Flow**

1. The system shows the note form and a reminder that Students cannot see notes.
2. The Staff member enters the text (1-2000 characters) and saves.
3. The system stores the note with author and time and shows it at the top of the notes list.

**Alternative Flows**

- A1. The Staff member cancels; nothing is stored.

**Exception Flows**

- E1. Empty or too long note: error shown.
- E2. Complaint not in an allowed status or not assigned to the department: refused.

**Postconditions**

- A new immutable note exists; no notification is sent to the Student.


## UC-12 Record Complaint Resolution

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-12 |
| Use Case Name | Record Complaint Resolution |
| Primary Actor | Department Staff |
| Secondary Actors | None |
| Description | A Staff member records how the problem was solved. The resolution details are mandatory for the status Resolved. |
| Trigger | The Staff member selects Resolved in UC-10. |
| Related UC relations | Extends UC-10 with condition 'new status = Resolved'. |
| Business Rules | BR-19, BR-23 |
| Requirements | FR-37, FR-38 |
| Screens | STF-07 |


**Preconditions**

- The Staff member started UC-10 for a complaint In Progress and selected Resolved.

**Main Success Flow**

1. The system shows the resolution form.
2. The Staff member enters the resolution summary (10-2000 characters).
3. The Staff member confirms.
4. In one transaction the system creates the resolution record (next resolution number), changes the status to Resolved, writes the history record and notifies the Student.
5. The system shows the Resolved complaint.

**Alternative Flows**

- A1. The Staff member cancels; status stays In Progress.

**Exception Flows**

- E1. Summary empty or shorter than 10 characters: status is not changed (BR-19).
- E2. Complaint not In Progress: refused.

**Postconditions**

- A resolution record exists and the complaint is Resolved; the Student sees the summary.


## UC-13 Assign / Reassign Complaint

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-13 |
| Use Case Name | Assign / Reassign Complaint |
| Primary Actor | Admin |
| Secondary Actors | Department Staff (receives notification) |
| Description | An Admin reviews incoming complaints, rejects invalid ones, assigns accepted ones to a department, reassigns when the department is wrong, and closes resolved complaints. |
| Trigger | The Admin opens a complaint from 'All Complaints' or the dashboard. |
| Related UC relations | None |
| Business Rules | BR-20, BR-23, BR-24, BR-27 |
| Requirements | FR-22, FR-26, FR-27, FR-28, FR-29, FR-30, FR-31, FR-32, FR-33, FR-41, FR-42, FR-43, FR-44, FR-45 |
| Screens | ADM-03, ADM-04, ADM-05 |


**Preconditions**

- The Admin is logged in.

**Main Success Flow**

1. The Admin opens a Submitted complaint; the system shows all data (submitter as 'Anonymous' for anonymous complaints).
2. The Admin chooses 'Start review'; the status becomes Under Review (T-02).
3. The Admin chooses 'Assign' and selects an active department (the category's default is pre-selected).
4. The system validates the transition (T-04), creates the assignment as current, changes the status to Assigned, writes the history record and notifies the Student and the department's Staff.
5. Reassignment: for an Assigned or In Progress complaint the Admin chooses 'Reassign', selects another department and enters a reason.
6. The system marks the old assignment not current, creates the new one, sets the status Assigned (T-07, T-08), writes the history record and notifies the Student and the new department.

**Alternative Flows**

- A1. Reject: the Admin rejects a Submitted or Under Review complaint with a reason (T-03, T-05); the status becomes Rejected and the Student is notified.
- A2. Close: for a Resolved complaint the Admin chooses 'Close' (T-10).
- A3. After an approved reopening (UC-17) the Admin repeats steps 3-4 for the complaint in Under Review.

**Exception Flows**

- E1. Department inactive or same as current: refused.
- E2. Reassignment or rejection without reason: refused.
- E3. Status not valid for the action: refused (BR-20).
- E4. Concurrent change by another Admin: the system reloads and asks again.

**Postconditions**

- The complaint has the new status, exactly one current assignment (when assigned), and history and notification records.


## UC-14 Manage Users

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-14 |
| Use Case Name | Manage Users |
| Primary Actor | Admin |
| Secondary Actors | None |
| Description | An Admin creates, edits, deactivates and reactivates user accounts, resets passwords and (only with MANAGE_PERMISSIONS) grants or revokes the identity-access permission. |
| Trigger | The Admin opens 'User Management'. |
| Related UC relations | None |
| Business Rules | BR-01, BR-05, BR-06 |
| Requirements | FR-07, FR-59, FR-60, FR-61, FR-62, FR-65, FR-66 |
| Screens | ADM-06 |


**Preconditions**

- The Admin is logged in.

**Main Success Flow**

1. The system lists users with role, department and status; the Admin can search and filter.
2. The Admin chooses 'New user' and enters login ID, name, role and (for Staff) department.
3. The system validates uniqueness and role/department consistency, creates the user with a temporary password and shows it once.
4. The Admin edits a user, deactivates or reactivates it, or resets the password.
5. A holder of MANAGE_PERMISSIONS opens an Admin user and grants or revokes VIEW_ANONYMOUS_IDENTITY; the system writes an audit record.

**Alternative Flows**

- A1. Search finds no user: empty-state message.

**Exception Flows**

- E1. Duplicate login ID, Staff without department or Student/Admin with department: refused.
- E2. Deactivating the last active Admin: refused.
- E3. Role change of a user with history: refused.
- E4. Permission change attempted by an Admin without MANAGE_PERMISSIONS: denied and audited.

**Postconditions**

- User data and permission grants are updated; permission changes are in the audit log.


## UC-15 Manage Departments and Categories

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-15 |
| Use Case Name | Manage Departments and Categories |
| Primary Actor | Admin |
| Secondary Actors | None |
| Description | An Admin maintains the departments that process complaints and the categories that Students choose from. |
| Trigger | The Admin opens 'Departments' or 'Categories'. |
| Related UC relations | None |
| Business Rules | BR-25 |
| Requirements | FR-63, FR-64 |
| Screens | ADM-07, ADM-08 |


**Preconditions**

- The Admin is logged in.

**Main Success Flow**

1. The system lists the items with status.
2. The Admin creates or edits an item (English and Arabic names; for a category also the default department).
3. The system validates and saves.
4. The Admin activates or deactivates an item.
5. Inactive categories disappear from the submission form; inactive departments cannot receive assignments.

**Alternative Flows**

- A1. Edit only the Arabic or English name.

**Exception Flows**

- E1. Duplicate name: refused.
- E2. Deactivating a department with Assigned or In Progress complaints: refused until they are reassigned or resolved.
- E3. Category default department inactive: refused.

**Postconditions**

- Departments and categories are updated; existing complaints keep their references.


## UC-16 Review Reopening Request

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-16 |
| Use Case Name | Review Reopening Request |
| Primary Actor | Admin |
| Secondary Actors | None |
| Description | An Admin examines a pending reopening request with the complaint's context before deciding. |
| Trigger | The Admin opens 'Reopening Requests' or the notification about a new request. |
| Related UC relations | None |
| Business Rules | BR-12, BR-16 |
| Requirements | FR-23, FR-27, FR-50 |
| Screens | ADM-09, ADM-02 |


**Preconditions**

- The Admin is logged in.
- At least one request is Pending.

**Main Success Flow**

1. The system lists requests (default filter Pending) with complaint number, Student's reason date and age of the request.
2. The Admin opens a request.
3. The system shows the Student's reason, the complaint's data, history, internal notes, the latest resolution and earlier reopening requests with their decisions.
4. The Admin continues with UC-17.

**Alternative Flows**

- A1. The Admin filters by Approved or Rejected to read earlier decisions.

**Exception Flows**

- E1. The request was decided by another Admin meanwhile: the system shows the decision and offers no decision buttons.

**Postconditions**

- No data is changed.


## UC-17 Approve / Reject Reopening

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-17 |
| Use Case Name | Approve / Reject Reopening |
| Primary Actor | Admin |
| Secondary Actors | Student (receives notification) |
| Description | An Admin approves or rejects a pending reopening request. Approval returns the complaint to Under Review; rejection keeps it Closed. |
| Trigger | The Admin chooses 'Approve' or 'Reject' while reviewing a request (UC-16). |
| Related UC relations | Includes UC-16 (a decision always follows a review). |
| Business Rules | BR-12, BR-13, BR-14, BR-15, BR-16, BR-24 |
| Requirements | FR-42, FR-44, FR-45, FR-51, FR-52, FR-53, FR-54 |
| Screens | ADM-09 |


**Preconditions**

- The Admin is logged in.
- The request is Pending and the complaint is Reopening Requested.

**Main Success Flow**

1. Approve: the Admin chooses 'Approve' and optionally enters a note.
2. The system sets the request to Approved with decision maker and time, changes the complaint status to Under Review (T-13), writes the history record and notifies the Student.
3. The Admin then assigns the complaint again with UC-13.

**Alternative Flows**

- A1. Reject: the Admin chooses 'Reject' and enters a reason (mandatory).
- A2. The system sets the request to Rejected, changes the complaint status to Closed (T-14), writes the history record and notifies the Student with the reason.

**Exception Flows**

- E1. Reject without reason: refused (BR-15).
- E2. Request is not Pending (decided already, even concurrently): refused, nothing changes (FR-53).
- E3. Failure while saving: the whole decision is rolled back.

**Postconditions**

- Request decided exactly once; the complaint is Under Review (approved) or Closed (rejected); the Student is notified; the request stays in history.


## UC-18 View Anonymous Submitter Identity

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-18 |
| Use Case Name | View Anonymous Submitter Identity |
| Primary Actor | Admin (with VIEW_ANONYMOUS_IDENTITY) |
| Secondary Actors | Audit and Security Component |
| Description | An Admin who holds the dedicated permission can see the identity behind one anonymous complaint when there is a justified need. Every attempt is audited. |
| Trigger | The Admin chooses 'View identity' on an anonymous complaint. |
| Related UC relations | None |
| Business Rules | BR-03, BR-04, BR-05, BR-06 |
| Requirements | FR-14, FR-65, FR-67, FR-68, FR-69, FR-71 |
| Screens | ADM-12, ADM-04 |


**Preconditions**

- The Admin is logged in.
- The complaint is anonymous.

**Main Success Flow**

1. The system checks the permission VIEW_ANONYMOUS_IDENTITY.
2. The system opens the restricted screen and asks for a justification (at least 10 characters).
3. The Admin enters the justification and confirms.
4. The system writes an audit record (actor, complaint, time, Granted, justification, IP) and shows the submitter's name and University ID for this complaint only.

**Alternative Flows**

- A1. The Admin cancels before confirming: no identity is shown; no access audit entry is created because no access was attempted.

**Exception Flows**

- E1. The Admin lacks the permission: access denied, no data returned, an audit record with outcome Denied is written (BR-06).
- E2. Justification missing or too short: refused; the attempt is audited as Denied.
- E3. The audit record cannot be written: the identity is not shown (no access without audit).
- E4. A Staff member or Student calls the same operation: denied and audited.

**Postconditions**

- Identity is shown only on this screen; an audit record exists for every attempt.


## UC-19 Generate Reports

| Item | Description |
|--------------------|--------------------------------------------------------------------------------|
| Use Case ID | UC-19 |
| Use Case Name | Generate Reports |
| Primary Actor | Admin |
| Secondary Actors | None |
| Description | An Admin generates statistical reports on complaints, department performance, reopening and feedback, and reviews student feedback. |
| Trigger | The Admin opens 'Reports' or 'Feedback'. |
| Related UC relations | None |
| Business Rules | BR-04, BR-08 |
| Requirements | FR-58, FR-70, FR-72, FR-73, FR-74, FR-75, FR-76 |
| Screens | ADM-10, ADM-11, ADM-02 |


**Preconditions**

- The Admin is logged in.

**Main Success Flow**

1. The Admin selects a date range and, optionally, department and category.
2. The system calculates counts by status, category and department, the average resolution time, the reopening rate and the average rating.
3. The system shows tables and charts.
4. The Admin optionally exports the report as CSV.
5. In 'Feedback' the Admin filters feedback by department, rating and date and reads comments without Student identities.

**Alternative Flows**

- A1. No data in range: the report shows zero values and a message.

**Exception Flows**

- E1. Invalid range (end before start): error shown.
- E2. Export failure: error with retry.

**Postconditions**

- No business data is changed.

