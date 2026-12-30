# Privacy in LinkUV

The production app has no analytics, accounts, remote assets, runtime packages or API calls. It uses no browser storage. Loading the hosted build may be logged by the host, including your IP address. Use the single HTML file for a local session.

- Input is handled as text. Do not paste private access links or credentials. The app does not fetch link previews, follow redirects or check short URLs.
- Changing the input discards previous results. The app holds your original and choices in the tab until they are cleared or the page is left. Clear replaces the input element. This does not securely erase browser memory, clipboard history or data held by extensions, the operating system or input methods.
- LinkUV never reads the clipboard. If writing fails, it selects the copy for manual copying. Check it before sharing.
- The tests in `tests/e2e` exercise the production build, watch for requests, check storage and exercise the offline file. You can repeat these checks with your browser’s Network and Storage panels and the built-in examples.

Opening the UV Suite menu works offline. Choosing another tool follows a fixed link to GitHub Pages in a new tab. Your browser contacts the destination host without sending a referrer, your input or your results.

Please use invented examples in bug reports.
