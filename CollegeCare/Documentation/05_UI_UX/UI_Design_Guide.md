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
UI/UX Design Guide
:::

::: {custom-style="CoverSmall"}
Design system, responsive layouts, bilingual rules and user journeys (design only - no frontend code)
:::

::: {custom-style="CoverSmall"}
Document ID: CC-UI-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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

This guide defines the visual and interaction design of CollegeCare. It accompanies the wireframes (document CC-UIW-01 and the SVG/PNG files in the folder Wireframes). It is **design only**: no HTML, CSS, JavaScript or framework code is part of this phase. The wireframes were drawn for this project (they are not screenshots) and every wireframe carries its screen ID, use cases and requirement IDs in its footer.

# 2. Design Principles

1. **Clarity for students first**: the Student path (submit, track) takes few steps and uses plain words (NFR-11).
2. **Status is always visible**: every complaint shows a colored status badge *and* the status name.
3. **Privacy by design**: anonymous submitters appear as 'Anonymous'; internal notes are marked INTERNAL; the identity screen is red and restricted.
4. **Consistency**: the same components in all three role areas.
5. **Bilingual and responsive**: Arabic (RTL) and English (LTR), desktop, tablet and mobile (FR-77, FR-78).
6. **Accessible**: contrast, keyboard use, labels (NFR-12).

# 3. Design System

![Figure 3-1 Design system sheet](Design_System_Sheet.png){width=100%}

## 3.1 Colors

**Table 3-1 Color tokens**

| Token | Value | Use |
|------------------|---------------------------|-------------------------------------------------------|
| Primary | #1F3A5F | Top bar, primary buttons, headings, active navigation |
| Accent | #1B8A8F | Charts, secondary highlights |
| Background | #F4F6FA | Page background |
| Surface | #FFFFFF | Cards, tables, forms |
| Border | #D5DCE6 | Card, table and input outlines |
| Text / Muted | #1E2A3A / #6B7A90 | Body text / helper text |
| Danger | #C0392B | Reject, restricted identity access, errors |
| Success | #2E9E5B | Approve, Resolved |
| Warning | #FFF3CD (fill) #7A5B00 (text) | Internal-note and anonymity notices |

## 3.2 Status badges

**Table 3-2 Status colors (all combinations meet contrast of white text on the badge color)**

| Status | Color | Arabic label |
|--------------------------------------|-------------------------|--------------------------------------|
| Submitted | #6B7A90 | مُقدَّمة |
| Under Review | #7B4FBF | قيد المراجعة |
| Assigned | #2F6FDE | مُسنَدة |
| In Progress | #D98E04 | قيد التنفيذ |
| Resolved | #2E9E5B | تم الحل |
| Reopening Requested | #E0662A | طلب إعادة فتح |
| Closed | #3E4C5E | مغلقة |
| Rejected | #C0392B | مرفوضة |

## 3.3 Typography

Latin: Inter or system sans-serif. Arabic: Cairo or Noto Sans Arabic. Sizes: H1 22 px bold, H2 14 px bold, body 13 px, small 11 px, minimum 11 px; line height 1.5. Numerals follow the user's language setting.

## 3.4 Components

**Table 3-3 Component rules**

| Component | Rules |
|----------------------|------------------------------------------------------------------------------|
| Buttons | Primary (one per area), secondary (outline), danger (reject, show identity), success (approve, confirm resolution), disabled (action not valid in the current status). Height 36 px, label always text. |
| Forms | Label above field; required fields marked *; character counters for long text; inline error under the field in danger color; entered data kept after an error. |
| Tables | Header row shaded; zebra rows; status shown as badge; 'Anonymous' shown in amber bold; pagination 20 rows; on mobile each row becomes a card. |
| Navigation | Left sidebar (right in Arabic) with role-specific menu; top bar with logo, notification bell with unread count, user name and language switch. |
| Notifications | Unread: highlighted row, bold text, orange dot. Read: plain. Opening a notification opens the complaint. |
| Banners | Yellow = internal / anonymity information. Red = restricted or audited action. Green = effect of a confirmed action. |
| Empty and error states | Every list has an empty-state text and a call to action; every failure shows a clear message and a retry. |


# 4. Responsive Layouts

**Table 4-1 Breakpoints**

| Breakpoint | Width | Layout |
|-----------------|-----------------|-------------------------------------------------------------------|
| Desktop | >= 1024 px | Sidebar 220 px + content up to 1000 px; two-column details (content + actions). |
| Tablet | 768 - 1023 px | Sidebar collapses to icons; side panels move below the main card. |
| Mobile | < 768 px | Top bar with menu button; single column; tables become cards; primary action as full-width button. Examples: STU-03 and STU-04 mobile wireframes. |


# 5. Arabic and English (RTL / LTR)

- The whole layout mirrors in Arabic: sidebar on the right, text right-aligned, icons that show direction (arrows, back) mirrored.
- Numbers, complaint numbers and login IDs keep left-to-right order inside right-to-left text.
- Every label, button, status, error and notification exists in both languages; no text is baked into images.
- The language switch (EN | عربي) is in the top bar and on the login page; the choice is stored in the user profile (FR-77).
- Wireframes of the Arabic variants: STU-02 and STU-03 (RTL).

# 6. User Journeys

## 6.1 J-1 Student submits a complaint

Use cases: UC-01, UC-02, UC-03

1. STU-01 Login
2. STU-02 Dashboard
3. STU-03 Submit Complaint (category, text, images, optional anonymous)
4. Confirmation with complaint number
5. STU-07 Notification when status changes

## 6.2 J-2 Student tracks a complaint

Use cases: UC-04, UC-05

1. STU-02 Dashboard
2. STU-04 My Complaints
3. STU-05 Complaint Details
4. STU-06 Complaint History

## 6.3 J-3 Student asks to reopen and gives feedback

Use cases: UC-06, UC-07

1. STU-05 Complaint Details (Resolved)
2. STU-09 Feedback
3. STU-08 Reopening Request
4. STU-07 Notification: approved or rejected with reason

## 6.4 J-4 Staff processes a complaint

Use cases: UC-08 to UC-12

1. STF-01 Login
2. STF-02 Dashboard
3. STF-03 Assigned Complaints
4. STF-04 Complaint Details
5. STF-05 Update Status (In Progress)
6. STF-06 Internal Notes
7. STF-07 Record Resolution (Resolved)

## 6.5 J-5 Admin triages and assigns

Use cases: UC-13

1. ADM-01 Login
2. ADM-02 Dashboard
3. ADM-03 All Complaints
4. ADM-04 Complaint Details (Start review / Reject)
5. ADM-05 Assign / Reassign

## 6.6 J-6 Admin decides a reopening request

Use cases: UC-16, UC-17

1. ADM-02 Dashboard (pending counter)
2. ADM-09 Reopening Requests (review, approve / reject with reason)
3. ADM-05 Assign again after approval

## 6.7 J-7 Admin views an anonymous identity

Use cases: UC-18

1. ADM-04 Complaint Details
2. ADM-12 Restricted Anonymous Identity Access (justification, confirmation)
3. Result shown; audit record written

## 6.8 J-8 Admin manages data and reads reports

Use cases: UC-14, UC-15, UC-19

1. ADM-06 Users
2. ADM-07 Departments
3. ADM-08 Categories
4. ADM-10 Reports
5. ADM-11 Feedback


# 7. Screen Inventory

**Table 7-1 Screens (28 required + 1 supporting dialog)**

| ID | Screen | Role | Use cases | Requirements |
|-------|---------------------|--------------|--------------|-------------------------------------------|
| STU-01 | Student Login | Student | UC-01 | FR-01 to FR-03, FR-05 to FR-07, FR-77 |
| STF-01 | Department Staff Login | Department Staff | UC-01 | FR-01 to FR-02, FR-06 |
| ADM-01 | Admin Login | Admin | UC-01 | FR-01 to FR-02, FR-06 |
| SUP-01 | Change Password (supporting dialog) | All | UC-01 | FR-08 |
| STU-02 | Student Dashboard | Student | UC-02, UC-04, UC-05 | FR-04, FR-17, FR-21, FR-76 to FR-77 |
| STU-03 | Submit Complaint | Student | UC-02, UC-03 | FR-09 to FR-15, FR-78 |
| STU-04 | My Complaints | Student | UC-04 | FR-17, FR-78 |
| STU-05 | Complaint Details | Student | UC-04, UC-06, UC-07 | FR-11, FR-16, FR-18, FR-20, FR-38, FR-46, FR-54 |
| STU-06 | Complaint History | Student | UC-04 | FR-19, FR-43 |
| STU-07 | Notifications | Student | UC-05 | FR-21, FR-24 to FR-25 |
| STU-08 | Reopening Request | Student | UC-06 | FR-46 to FR-49 |
| STU-09 | Feedback | Student | UC-07 | FR-55 to FR-57 |
| STF-02 | Department Staff Dashboard | Department Staff | UC-08 | FR-04, FR-22, FR-25, FR-34, FR-76 to FR-77 |
| STF-03 | Assigned Complaints | Department Staff | UC-08 | FR-34, FR-41 |
| STF-04 | Complaint Details (Staff) | Department Staff | UC-09, UC-11 | FR-35, FR-39, FR-70 |
| STF-05 | Update Status | Department Staff | UC-10 | FR-36 to FR-37, FR-40, FR-42, FR-44 |
| STF-06 | Internal Progress Notes | Department Staff | UC-11 | FR-39 |
| STF-07 | Record Resolution | Department Staff | UC-12 | FR-37 to FR-38 |
| ADM-02 | Admin Dashboard | Admin | UC-16, UC-19 | FR-04, FR-23, FR-50, FR-76 to FR-77 |
| ADM-03 | All Complaints | Admin | UC-13 | FR-26, FR-78 |
| ADM-04 | Complaint Details (Admin) | Admin | UC-13, UC-18 | FR-27 to FR-28, FR-31 to FR-32, FR-42 to FR-45, FR-54, FR-70 |
| ADM-05 | Assign / Reassign | Admin | UC-13 | FR-29 to FR-30, FR-33 |
| ADM-06 | User Management | Admin | UC-14 | FR-07, FR-59 to FR-62, FR-65 to FR-66 |
| ADM-07 | Department Management | Admin | UC-15 | FR-63 |
| ADM-08 | Category Management | Admin | UC-15 | FR-64 |
| ADM-09 | Reopening Requests | Admin | UC-16, UC-17 | FR-45, FR-50 to FR-53 |
| ADM-10 | Reports | Admin | UC-19 | FR-70, FR-72 to FR-75 |
| ADM-11 | Feedback | Admin | UC-19 | FR-58, FR-70 |
| ADM-12 | Restricted Anonymous Identity Access | Admin | UC-18 | FR-14, FR-67 to FR-69, FR-71 |

