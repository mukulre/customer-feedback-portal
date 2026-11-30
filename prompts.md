Build a responsive Customer Feedback Management Portal for ITTechGenie using only HTML, CSS and JavaScript. No backend, no database. Create 3 files: index.html, style.css, app.js.

Features:

1. A feedback form with customer name, service name, rating (1 to 5), category (Appreciation, Suggestion, Complaint, General Feedback) and comments.
2. Validate that all required fields are filled.
3. Generate a unique feedback reference ID for every submission, like FB-1001.
4. A management dashboard table showing all feedback.
5. Filters by rating, category and status.
6. Status values: New, Under Review, Closed, with a dropdown to update the status.
7. Summary cards: total feedback, count per status, and average rating.
8. Save everything in localStorage so data stays after a browser refresh.
9. Put the logic in separate functions (validateFeedback, generateId, filterFeedback, calculateAverage) so they can be tested.
