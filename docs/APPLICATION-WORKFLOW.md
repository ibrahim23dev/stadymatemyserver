# Application workflow

The currently implemented workflow is limited to schema-supported states:

```text
DRAFT -> SUBMITTED -> UNDER_REVIEW -> DOCUMENTS_REQUIRED -> UNDER_REVIEW
                                  \-> ACCEPTED | REJECTED | WITHDRAWN
```

Students may edit or delete only drafts. Submission requires a published program belonging to the selected published university. Students may withdraw non-terminal applications. Administrative status transitions are allowlisted and create a student notification transactionally.

The extended workflow, immutable history, intake validation, document requirements, assignment and notes remain tracked in `IMPLEMENTATION-STATUS.md` and require a migration before production use.
