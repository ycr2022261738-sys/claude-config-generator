# Testing Rules

## General

- Write tests alongside implementation code.
- Tests should be deterministic and isolated.
- Mock external dependencies; don't mock domain logic.

## Coverage

- Aim for meaningful coverage, not 100% metrics.
- Critical paths and edge cases must have tests.
- Bug fixes should include a regression test.

## Test Structure

- Follow Arrange / Act / Assert pattern.
- One assertion per test is ideal, but not a hard rule.
- Test names should describe the scenario and expected outcome.

## Running Tests

- Run the full suite before committing.
- Run affected tests during development.
- Don't skip tests without documenting the reason.
