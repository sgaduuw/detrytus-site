"""A Markdown list item that Python-Markdown did not recognise shows its
marker to the reader as text. Checks the built site, out/."""

import re
import unittest

from test_site import pages

# A line of prose that starts with "- ", a bullet Markdown did not take as one.
LEAKED_MARKER = re.compile(r"^[ \t]*- ", re.MULTILINE)


class ListMarkers(unittest.TestCase):
    def test_no_list_marker_leaks_into_prose(self):
        for url, page in pages().items():
            found = LEAKED_MARKER.findall(page.prose)
            self.assertEqual(found, [], url)


if __name__ == "__main__":
    unittest.main()
