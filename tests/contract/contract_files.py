"""契約テストが読む、`dashboard/contract/` のファイル。"""

import json
from pathlib import Path


CONTRACT = Path(__file__).resolve().parents[2] / "dashboard" / "contract"


def read_contract(name):
    """`dashboard/contract/` の JSON を読む。"""
    return json.loads((CONTRACT / name).read_text(encoding="utf-8"))
