# Mail History

[Open Mail History](https://coolcode.ca/mailhistory/) · [Compare 2004 inboxes](https://coolcode.ca/mailhistory/#compare=hot-before,gmail-launch) · [Explore the 2013 shared limit](https://coolcode.ca/mailhistory/#compare=gmail-ten,gmail-pool)

<!-- coolcode:guide -->
Compare the 2 MB implied by Microsoft's free Hotmail upgrade announcement with Gmail's 1,000 MB preview in 2004. Change the assumed size of a message to see how many whole messages each empty inbox could hold. The shared Gmail pool also lets you reserve space for files and photos.

Use the attachment checker separately. A mailbox quota describes stored mail, while a provider can set different limits for sending an attachment or receiving an entire message. Each dated entry links to the provider's original announcement.
<!-- /coolcode:guide -->

## Sources and method

[Dated data](web/quotas.json) keeps mailbox allowances and attachment or message limits separate. Each record carries its provider source URL. The effective rollout may have varied by market and account. Free, paid and institutional accounts are labelled individually. For storage, 1 GB equals 1,000 MB and 1 MB equals 1,000 kB. Whole messages equal the floor of available kB divided by each message’s assumed stored size.

The file comparison uses decimal MB except where Fastmail explicitly gives MiB. The optional encoding estimate counts four Base64 characters per three file bytes rounded up in blocks. It excludes headers, line breaks and other content. File-size limits apply to the raw file. Comparing a file with a whole-message limit gives only a lower bound.

## Expand or customize

Edit `web/quotas.json` and add a record with a stable unique id, the fields shown by the nearest comparable entry, an ISO date and a primary HTTPS source. Change the two default ids in `pair` to adjust the starting comparison. Filters and menus read all records. For a new release, preserve the old edition in Git, update the edition field, visible dates and examples, and reconcile the coverage assertions in `tests/test_edition.py`. This is a hand-reviewed reference with no scheduled refresh.

No searches or calculator entries are uploaded. Only the selected public ids are reflected in page fragments. The shared CoolCode navigation, visit counter and issue link use the site template. Opening an external reference contacts the publisher.

Using Python 3.12+ and Node 24+, run the following commands from the root.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

Preview at http://localhost:8000/. The test-only Playwright setup uses `python3 -m pip install -r tests/browser-requirements.txt`, `python3 -m playwright install chromium` and `python3 tests/browser_smoke.py`. Set CHROMIUM_PATH to use an installed browser. The browser test provides a local stand-in for the shared site asset. The application needs no API key. Reviewed changes to main build and publish through GitHub Pages after the tests pass.
