import json, unittest, datetime
from pathlib import Path
from urllib.parse import urlsplit

class TestRecords(unittest.TestCase):
    def test_sources(self):
        d=json.loads(Path('web/quotas.json').read_text())
        cutoff=datetime.date.fromisoformat(d['edition'])
        rows=d['records']+d.get('attachments',[])
        self.assertEqual(len({r['id'] for r in rows}),len(rows))
        for r in rows:
            url=urlsplit(r['source'])
            self.assertEqual(url.scheme,'https')
            self.assertTrue(url.hostname and not url.username)
            self.assertLessEqual(datetime.date.fromisoformat(r['date']),cutoff)
        for value in d['pair']:
            self.assertIn(value,{r['id'] for r in d['records']})
        self.assertEqual(len(d['records']),21)
        self.assertEqual(len(d['attachments']),7)
        self.assertTrue(all(r['mb']>0 for r in d['records']))
        self.assertTrue(all(r['unit'] in ('MB','MiB') for r in d['attachments']))
