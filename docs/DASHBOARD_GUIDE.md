# Report navigation and interpretation

Five primary pages use native Power BI visuals and slicers:

1. Executive overview: volume, punctuality, cancellation/diversion rates, signed delay, monthly trends, carrier comparison and metric definitions.
2. Airline performance: carrier filter, rates with eligible volumes, contextual rank and monthly comparison.
3. Airport & route intelligence: separate origin/destination filters, airport tables, minimum-volume and Top-N selectors, directed-route investigation table.
4. Delay & disruption: reported category minutes, monthly attribution, cancellation codes, diversions and attribution coverage.
5. Operational trends: weekday order, origin-local scheduled departure bands, airline–origin investigation matrix and questions for follow-up.

Use page tabs to return to overview. Month and carrier slicers are page-local. Slicer lists are scrollable; use erasers to clear selections. Reset page filters uses a saved bookmark, targets page slicers only, and requires Ctrl-click in Desktop. View → Bookmarks provides direct invocation. The airport reset was tested with January selected and restored annual totals without clearing the Top-N route filter.

Right-click a route row → Drill through → Route detail to retain its context. This was tested with ABE → BNA (67 flights). The route table explicitly excludes blank Top Route Delay % and sorts disruption rank ascending. Threshold and Top N are independent; dense ties can produce more than N rows. Low thresholds can surface small routes: increase minimum eligible flights before interpreting rates.

Two helpers are hidden in report view but visible as authoring tabs: Route detail and Punctuality definitions. Report-page tooltip bindings and contextual cell-color definitions are present; hover behavior and visible cell colors remain unverified. Color bands below 75%, 75–85%, and 85%+ are exploratory aids, not contractual targets. All five populated report pages have authentic screenshots in screenshots/.
