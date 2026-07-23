
# Admin Portal Improvements
## Music Academy Management System

This document lists the recommended improvements for the Admin Portal specification before implementation.

## 1. Do Not Delete Students When Deleting a Batch (Highest Priority)

### Current Issue
Deleting a batch also deletes students and class history.

### Why This Is a Problem
- Student history is permanently lost.
- Attendance records disappear.
- Lesson notes disappear.
- Reports cannot be generated later.

### Recommended Solution
- Archive the batch instead of deleting it.
- Set `batch.status = "archived"`.
- Set `student.batch_id = null`.
- Preserve attendance and class history.

---

## 2. Never Reset Student Role

### Current Issue
Changing `role` to `None` when a course finishes.

### Recommended Solution
Keep:
- `role = student`

Only change:
- Active
- Inactive
- Completed

---

## 3. Add Student Status

Recommended values:
- Pending
- Active
- Inactive
- Completed

Benefits:
- Better filtering
- Better reporting
- History preservation

---

## 4. Add Batch Status

Recommended values:
- Active
- Completed
- Archived

---

## 5. Add Teacher Status

Recommended values:
- Active
- Inactive
- On Leave

---

## 6. Prevent Teacher Schedule Conflicts

Before saving a batch, check:
- Same teacher
- Same day
- Same time

Reject the assignment if a conflict exists.

---

## 7. Add Batch Capacity

Store:
- Maximum Students
- Current Students

Reject enrollment when the batch is full.

---

## 8. Preserve Student Course History

Future improvement:

Student
→ Enrollment History
→ Multiple completed courses

---

## 9. Teacher Removal

Instead of deleting:
- Set status to Inactive.
- Remove from active batches.
- Keep historical records.

---

## 10. Add Search

Provide:
- Student Search
- Teacher Search
- Batch Search

---

## 11. Improve Dashboard

Show:
- Total Students
- Active Students
- Pending Teacher Approvals
- Active Batches
- Today's Classes
- Upcoming Classes
- Teachers On Leave

---

## 12. Decide Whether Students Should See Classmates

Discuss with the academy owner.

If not required, only show the student's own information.

---

## 13. Additional Classes

Instead of regenerating the schedule:
- Increase total classes.
- Create only additional sessions.

---

## 14. Future Enrollment Model

Current:
Student → Batch

Future:
Student → Enrollment → Batch → Teacher → Schedule

---

# Priority

## Phase 1
- Archive instead of delete.
- Add Student Status.
- Keep permanent Student role.
- Teacher schedule conflict check.
- Batch capacity.

## Phase 2
- Batch Status.
- Teacher Status.
- Dashboard improvements.
- Search.
- Decide classmate visibility.

## Phase 3
- Enrollment history.
- Additional class packages.
- Reporting.

---

# Final Recommendation

The Admin Portal should remain the central control point of the system.

It should manage:
- Teachers
- Students
- Batches
- Teacher assignments
- Student assignments
- Schedules
- Capacity
- Historical records

Prefer archiving and status changes instead of permanently deleting data.
