"""Minimal JSON-stat 2.0 reader for Eurostat payloads."""
import itertools
import json


def load(path):
    d = json.loads(open(path).read())
    ids = d["id"]
    cats = []
    for dim in ids:
        index = d["dimension"][dim]["category"]["index"]
        cats.append(sorted(index, key=index.get))
    table = {}
    for flat, combo in enumerate(itertools.product(*cats)):
        v = d["value"].get(str(flat))
        if v is not None:
            table[combo] = v
    labels = {dim: d["dimension"][dim]["category"]["label"] for dim in ids}
    return Cube(ids, table, labels, d.get("updated"))


class Cube:
    def __init__(self, ids, table, labels, updated):
        self.ids, self.table, self.labels, self.updated = ids, table, labels, updated
        self._single = {}
        for i, dim in enumerate(ids):
            vals = {k[i] for k in table}
            if len(vals) == 1:
                self._single[dim] = next(iter(vals))

    def get(self, default=None, **coords):
        """Value at coords; dimensions with a single value may be omitted."""
        try:
            key = tuple(coords[dim] if dim in coords else self._single[dim] for dim in self.ids)
        except KeyError as e:
            raise KeyError(f"give a value for dimension {e}") from None
        return self.table.get(key, default)
