# Security Specification for LỚP 3 TUỔI A4

## Data Invariants
1. A Student must belong to a Class.
2. A MealRecord or HealthRecord must belong to a Student.
3. An ActivityLog must belong to a Class.
4. Parents can only access data (Student info, Meals, Health) related to their own children.
5. Teachers can only manage data for the Class they are assigned to.

## The "Dirty Dozen" Payloads (Denial Tests)
1. Parent attempts to read another parent's child's HealthRecord.
2. Parent attempts to update a Student's name (Immutability check).
3. Teacher attempts to create an ActivityLog with a 2MB description (Size check).
4. Unauthenticated user attempts to read any Student data.
5. Parent attempts to send a message as another user.
6. User attempts to change their own role from 'parent' to 'teacher' in their profile.
7. Parent attempts to delete a MealRecord created by a teacher.
8. Attacker attempts to inject a script tag into an ActivityLog description.
9. Attacker attempts to create a document with an ID longer than 128 characters.
10. Parent attempts to read the entire 'users' collection.
11. User attempts to set 'createdAt' to a future date instead of server time.
12. Teacher attempts to update a class ID on a Student record.

## Security Rules Plan
- Global deny-all.
- Reusable `isSignedIn()`, `isValidId()`, `isTeacher()`, `isParent()`.
- Explicit schema validation for all entities.
- `affectedKeys()` checks for updates to prevent privilege escalation.
