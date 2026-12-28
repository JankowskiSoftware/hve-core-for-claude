<!-- markdownlint-disable-file -->
# RPI Plan: Export monthly orders as CSV

## Task Metadata

* Task ID: orders-csv-export
* Task slug: orders-csv-export
* Plan date: 2027-01-11

## Executive Summary

* Bottom line: A Download button on the Orders page saves the chosen month as a CSV file (FR-001).
* Planning result: Ready after one answer (D1).

### What You May Not Know

* Cancelled orders are left out of the file (AC-001).

## Phase Checklist

<!-- rpi:phase id=P01 -->
### [ ] P01: Export endpoint

Goals:
* The server returns one month of orders as CSV.

Dependencies:
* None

<!-- rpi:task id=P01-T01 -->
#### [ ] P01-T01: Query one month

Goals:
* Only orders of the chosen month, without cancelled ones.

Requirements:
* FR-001

Details:
* Edit OrderRepository.cs.

References:
* None

Dependencies:
* None

<!-- rpi:task id=P01-T02 -->
#### [ ] P01-T02: Write the CSV

Goals:
* Columns are date, customer and total, and the file opens in Excel.

Requirements:
* FR-001

Details:
* Add OrderExport.cs.

References:
* None

Dependencies:
* P01-T01

<!-- rpi:phase id=P02 -->
### [ ] P02: Download button

Goals:
* Finance starts the download from the Orders page.

Dependencies:
* P01

<!-- rpi:task id=P02-T01 -->
#### [ ] P02-T01: Add Download next to the month picker

Goals:
* One press downloads the chosen month.

Requirements:
* FR-001

Details:
* Edit OrdersPage.razor.

References:
* None

Dependencies:
* P01-T02

## User Decisions and Requirements

### Confirmed User Direction

* One chosen month, for Finance.

### Planning Decisions and Feedback

| Group | Decision or feedback item    | Status          | Owner | Rationale or input needed | Evidence | Planning impact |
|-------|------------------------------|-----------------|-------|---------------------------|----------|-----------------|
| D1    | Which date decides the month | input requested | user  | See the block             |          | P01-T01         |

#### D1: Which date decides the month

An order placed on 31 March and shipped on 2 April: which month is it in?

* A (recommended): Order date, because the ticket asks for orders of a month.
* B: Shipping date, if Finance books by delivery.

## Planning Readiness and Next Step

| Field                            | Record         |
|----------------------------------|----------------|
| Planning execution and readiness | Waiting for D1 |

## Functional Requirements

* FR-001: Finance can download one chosen month of orders as CSV.

## Non-Functional Requirements

* NFR-001: A large month is streamed, not held in memory.

## Follow-Up Items

* PDF export. Owner: user.

## Handoff

* Authoritative implementation handoff: Planning Readiness and Next Step
