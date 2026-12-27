# [Bug] Checkout returns HTTP 500 after clicking Pay in Chrome 130

## Description
Customers cannot finish a purchase. Checkout fails after they click Pay. It worked yesterday.

## Environment
Chrome 130, other details Unknown

## Steps to Reproduce
1. Open the checkout in Chrome 130.
2. Click Pay.

## Expected Result
The order is created.

## Actual Result
The server returns HTTP 500 and no order is created.

## Acceptance Criteria
- [ ] Given a filled cart in Chrome 130, when the customer clicks Pay, then the order is created.
- [ ] Given the same steps, when the payment is submitted, then the server does not return HTTP 500.

## Open Questions
- Does the error also occur in other browsers?
- Was anything deployed since yesterday?
