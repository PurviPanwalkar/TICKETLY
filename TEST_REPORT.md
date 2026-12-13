# TICKETLY – Test Report

## 1. Introduction

This document presents the testing results of the TICKETLY Event Ticket Booking System.

The backend application was tested using Pytest to verify API functionality, authentication, event management, booking operations, and business logic.

The primary objective was to ensure that the application behaves correctly under normal and invalid conditions.

## 2. Testing Environment

| Component | Details |
|---|---|
| Operating System | Windows |
| Programming Language | Python 3.12.0 |
| Testing Framework | Pytest 9.1.1 |
| API Framework | FastAPI |
| Database | SQLite |
| HTTP Testing Library | HTTPX |

## 3. Test Execution

The following command was used to execute the backend test suite:

```bash
python -m pytest -v
```

## 4. Test Results Summary

The latest verified test execution produced the following results:

| Metric | Result |
|---|---:|
| Total Tests Executed | 15 |
| Passed Tests | 15 |
| Failed Tests | 0 |
| Skipped Tests | 0 |
| Warnings | 62 |
| Success Rate | 100% |
| Execution Time | 13.29 seconds |

### Overall Result: PASSED

```text
15 passed, 62 warnings in 13.29s
```

All 15 collected automated tests passed successfully.

## 5. Testing Areas

The following application functionalities were covered by the automated backend tests:

### Authentication Testing
- User registration.
- User login.
- Authentication token validation.
- Current user information.
- Duplicate email validation.
- Access control.

### Event Management Testing
- Event retrieval.
- Event creation.
- Administrator authorization.
- Duplicate event code validation.

### Booking Testing
- Successful ticket booking.
- Available seat reduction after booking.
- Seat restoration after cancellation.
- Prevention of overbooking.
- Rejection of repeated booking cancellation.
- Authentication requirements for booking operations.

### Input Validation
- Invalid request handling.
- Ticket quantity validation.
- Rejection of unsupported or invalid values.

## 6. Warnings and Observations

Although all tests passed, Pytest reported 62 warnings.

The warnings primarily relate to deprecated functionality, including:

- FastAPI's deprecated `on_event` approach.
- Usage of `datetime.utcnow()`.

These warnings did not cause any test failures.

They have been identified as areas for future code improvements.

## 7. Conclusion

The TICKETLY backend test suite successfully completed all 15 automated tests.

The testing process verified important application functionalities, including user authentication, event management, booking operations, seat availability, and booking cancellation.

The final result was:

**15 Passed | 0 Failed | 100% Test Success Rate**

This demonstrates that the tested backend functionalities are working as expected under the covered test scenarios.

Further improvements can include additional integration testing, frontend testing, and reducing existing deprecation warnings.
