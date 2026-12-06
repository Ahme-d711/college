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
Project Design Report
:::

::: {custom-style="CoverSmall"}
Final report of Phase 1 - Documentation (design approval gate)
:::

::: {custom-style="CoverSmall"}
Document ID: CC-FINAL-01 | Version 1.0 | Status: Phase 1 - Documentation (awaiting approval) | Date: 2026-12-06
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


# 1. Executive Summary

CollegeCare is a centralized web platform through which students submit and track complaints about college maintenance, facilities and student services, and through which administrators and department staff process them. Phase 1 produced the complete academic documentation package: SRS, Use Case analysis, eight UML diagrams, database design, UI/UX wireframes and a requirements traceability matrix. **No application code, no database implementation and no package installation was done.** Implementation starts only after the explicit approval sentence defined in Section 9.

**Table 1-1 Package in numbers**

| Item | Count |
|--------------------------------------------------|--------------------------------------------------|
| Functional requirements | 78 |
| Non-functional requirements | 20 |
| Business rules | 27 (25 final decisions + 2 derived) |
| Use cases (all with detailed specifications) | 19 |
| Complaint statuses / valid transitions | 8 / 14 |
| UML diagrams (required types / files incl. 7 sequence diagrams) | 8 / 14 |
| Database entities | 18 |
| Wireframes (screens incl. variants) | 33 (28 required screens + 1 supporting + 4 variants) |
| Test cases (one per FR) + security tests | 78 + 10 |
| Assumptions recorded | 25 |


# 2. Project Overview

## 2.1 Scope

Included: authentication, complaint submission, anonymous complaints, categories, image attachments, tracking, assignment, status management, history, notifications, reopening request and approval, student feedback, administrative dashboard, reports. Excluded: grades, examinations, course registration, attendance, payments, a complete university ERP, faculty academic management.

## 2.2 Actors

Student (primary user), Department Staff and Admin (internal roles). Only an Admin with the dedicated permission VIEW_ANONYMOUS_IDENTITY can see an anonymous submitter; every attempt is audited.

# 3. Method: Phase Gates

**Table 3-1 Gates**

| Gate | Work | Output | Verification done |
|-------|---------------------|------------------------------------|------------------------------------|
| 1 | Requirements analysis | Requirements_Analysis, assumption and observation registers | Brief re-read against checklist; 11 observations resolved |
| 2 | SRS | CollegeCare_SRS (22 sections) | Every FR testable; ids checked automatically |
| 3 | Use cases | Use Case Diagram, 19 specifications | Actor permission matrix checked against SRS access matrix |
| 4 | UML | 8 diagram types, 7 sequence diagrams | Status, class and entity names compared with SRS and ERD by script |
| 5 | Database design | ERD, data dictionary (18 entities) | ERD entity set equals data dictionary; integrity rules listed |
| 6 | UI/UX | 28 screens + supporting dialog, variants, design guide | Screen inventory linked to FRs and use cases |
| 7 | Traceability and review | RTM, assumptions, this report | Coverage checks in Section 6 |


# 4. Deliverables

**Table 4-1 Documents (folder in front of each file name as in Part 12 of the brief)**

| Deliverable | Editable source | DOCX | PDF | PDF pages |
|---------------------------|----------------------|----------------------|----------------------|-------|
| Requirements Analysis (Gate 1) | Requirements_Analysis.md | Requirements_Analysis.docx | Requirements_Analysis.pdf | 6 |
| Software Requirements Specification | CollegeCare_SRS.md | CollegeCare_SRS.docx | CollegeCare_SRS.pdf | 21 |
| Use Case Descriptions (19) + Use Case Diagram | Use_Case_Descriptions.md | Use_Case_Descriptions.docx | Use_Case_Descriptions.pdf | 18 |
| UML Diagrams (8 types) | CollegeCare_UML_Diagrams.md | CollegeCare_UML_Diagrams.docx | CollegeCare_UML_Diagrams.pdf | 22 |
| Database Design (ERD + Data Dictionary) | Database_Design.md | Database_Design.docx | Database_Design.pdf | 14 |
| UI/UX Design Guide | UI_Design_Guide.md | UI_Design_Guide.docx | UI_Design_Guide.pdf | 7 |
| UI Wireframes (33 images) | UI_Wireframes.md | UI_Wireframes.docx | UI_Wireframes.pdf | 37 |
| Requirements Traceability Matrix | Requirements_Traceability_Matrix.md | Requirements_Traceability_Matrix.docx | Requirements_Traceability_Matrix.pdf | 11 |
| Unresolved Assumptions | Unresolved_Assumptions.md | Unresolved_Assumptions.docx | Unresolved_Assumptions.pdf | 5 |


**Diagram sources (editable) and renderings:** 02_Use_Cases/Use_Case_Diagram (.svg, .png); 03_UML_Diagrams/*/ (.dot or .mmd, .svg, .png); 04_Database_Design/ERD (.mmd, .svg, .png); 05_UI_UX/Wireframes (.svg, .png) and Design_System_Sheet (.svg, .png); Data_Dictionary.csv.

# 5. Key Design Decisions

**Table 5-1 Decisions**

| Topic | Decision | Why |
|---------------|----------------------------------------------|--------------------------------------|
| Anonymity | Complaints has no submitter column; a restricted ComplaintSubmitters link exists for all complaints; staff-facing queries never read it | Staff cannot see identities even by mistake; students still see their own anonymous complaints |
| Identity permission | Dedicated, per-user permission VIEW_ANONYMOUS_IDENTITY, never attached to roles; granted only by MANAGE_PERMISSIONS holders | Final rule: not given automatically to all Admins |
| Audit | Denied and granted attempts are both logged; audit log append-only; no identity access without a written audit record | Final rule: auditing mandatory |
| Lifecycle | 14 explicit transitions with actor, guard and mandatory data; no free status editing | Final rule: no arbitrary transitions; resolution details mandatory |
| Two rejections | Rejected (final) for complaints; Closed for rejected reopening requests | Final rule: do not confuse them |
| Reopening | ReopeningRequests entity, unique pending per complaint, eligibility window (assumption) | Final rules BR-11 to BR-18 |
| Resolutions | ComplaintResolutions entity (one per cycle) and one feedback per resolution | Repeated reopening must keep every resolution and rating |
| Architecture | Layered, acyclic dependencies; persistence implements domain interfaces | NFR-15; technology stack deliberately not chosen yet |


# 6. Consistency Review (executed checks)

The checks below were executed on the final files by a script and are the basis for the consistency statement.

**Table 6-1 Automated consistency checks**

| Check | Result |
|---------------------------------------------------------------------|-------------------------------|
| Every FR has use case, UML diagram, UI screen, module and test case, and all references exist | PASS |
| Every use case (UC-01 to UC-19) realizes at least one FR | PASS |
| Every screen supports at least one FR or use case | PASS |
| Every database entity is used by at least one FR | PASS |
| All requirement, rule, use case, transition and assumption identifiers cited in the documents exist | PASS |
| ERD entities equal the 18 entities of the data dictionary | PASS |
| State diagram shows all 14 transitions T-01 to T-14 | PASS |
| State diagram contains all 8 statuses | PASS |
| Class diagram contains all 17 classes of the brief plus ComplaintSubmitter and ComplaintResolution | PASS |
| Use Case Diagram identical in 02_Use_Cases and 03_UML_Diagrams (PNG and SVG) | PASS |
| Seven sequence diagrams present | PASS |
| Wireframes: 9 Student + 7 Staff + 12 Admin screens present | PASS |
| No application code, no database implementation, no package install in the deliverable folder | PASS |


# 7. Assumptions and Open Questions

The 25 assumptions are in 06_Traceability/Unresolved_Assumptions. The decisions most likely to change the design are: external notification channel and identity source (A-01, A-02), automatic closing (A-04), the definition of 'eligible for reopening' (A-06), management of the identity permission (A-13), audit-log review screen (A-14) and data retention (A-22).

# 8. Limitations and Honest Notes

- **Diagram tooling:** PlantUML is not available in the authoring environment. Diagrams are authored in Mermaid, Graphviz DOT and SVG, which are editable text sources; they are not PlantUML or draw.io files. The Use Case Diagram was drawn directly as SVG for a clean layout.
- **Layout quality:** automatic layout (Mermaid/Graphviz) was used for the class, activity, component and ERD diagrams. They are complete and correct but dense; for reading in detail use the SVG/PNG files in the diagram folders (zoomable), not the reduced pictures in the printed documents.
- **Wireframes** are low-fidelity and drawn specifically for this project; they are not final visual designs. Arabic is shown in the RTL variants of STU-02 and STU-03 only; the other screens are in English and follow the same mirroring rules (UI Design Guide, Section 5).
- **PDF files** were produced by converting the DOCX files with LibreOffice (tables of contents updated before export). DOCX files were also re-saved by LibreOffice, so Word may show small style differences.
- **Tests:** only test *cases* are defined. No test was run because nothing is implemented; no result is claimed.
- **Process:** command-line tools were used only to generate and convert documents. Nothing was installed and no application folder was created.
- The documents are AI-generated academic drafts and should be reviewed by the project owner and the course instructor.

# 9. Approval Gate

Phase 1 is complete. The project **stops here**. Implementation (Phase 2) starts only when the project owner sends exactly:

**APPROVED – START PHASE 2 IMPLEMENTATION**

Silence or a request to continue documentation is not approval. Before implementation the technical stack will be proposed and confirmed (Part 14 of the brief).
