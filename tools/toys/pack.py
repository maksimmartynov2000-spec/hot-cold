# Сжать модели для показа и для игры: вершины по столбцам и разностями, сверху gzip — выходит втрое меньше
import sys, os, gzip, json, numpy as np
here = os.path.dirname(os.path.abspath(__file__))
def pack(name):
    m = json.load(open(os.path.join(here, name + '.json'))); b = open(os.path.join(here, name + '.bin'), 'rb').read(); n = m['verts']; v = np.frombuffer(b[:n * 20], 'u1').reshape(n, 20); ix = np.frombuffer(b[n * 20:], '<u2').astype(np.int32)
    assert not m['wide']; seen, at = np.unique(ix, return_index=True); o = seen[np.argsort(at)]; new = np.zeros(n, int); new[o] = np.arange(len(o)); ix, v = new[ix], v[o]; m['verts'] = len(o); cols = lambda a: np.ascontiguousarray(a).view('u1').reshape(len(a), -1).T.tobytes()
    d = np.diff(v[:, :6].copy().view('<i2').reshape(-1, 3).astype(np.int32), axis=0, prepend=0).astype('<i2'); r = np.diff(v[:, 6:].astype(np.int16), axis=0, prepend=0).astype('u1'); t = np.diff(ix, prepend=0).astype('<i2').reshape(-1, 3)
    return m, gzip.compress(cols(d) + r.T.tobytes() + cols(t), 9, mtime=0)
