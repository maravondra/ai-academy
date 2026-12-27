# Writing acceptance criteria

A criterion describes one observable result that a tester can mark as passed or failed.

## Rules

- One condition per item.
- Describe behavior, not implementation.
- Use a number only if the request gives one. Otherwise ask for it under Open Questions.

## Good

- Given a registered user, when they request a password reset, then an email with a reset link is sent to their address.
- Given an expired reset link, when the user opens it, then the page offers to send a new one.

Why: each has a starting state, an action and a result you can observe.

## Bad

- The page is fast and user-friendly. (Nobody can decide pass or fail.)
- Use Redis for reset tokens. (Implementation, not behavior.)
- Reset works and emails are sent and links expire. (Three conditions in one.)
