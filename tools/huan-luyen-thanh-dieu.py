"""Huấn luyện mô hình thanh 1–4 cho js/17-thanh-dieu.js.
Bước 1: node tools/kiem-thu-thanh-dieu.js --xuat   (tạo /tmp/thanh-dieu-ds.json từ các bản ghi trong audio/)
Bước 2: python3 tools/huan-luyen-thanh-dieu.py      (in kiểm chéo theo từng từ và dòng `const MODEL = ...` để dán vào file JS)
Cần: numpy, scikit-learn."""
import json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from sklearn.preprocessing import StandardScaler

D = json.load(open('/tmp/thanh-dieu-ds.json'))
X = np.array([d['x'] for d in D]); y = np.array([d['y'] for d in D]); g = np.array([d['g'] for d in D])
pred = np.zeros_like(y)
for tr, te in GroupKFold(5).split(X, y, g):
    sc = StandardScaler().fit(X[tr]); m = LogisticRegression(C=3, max_iter=5000).fit(sc.transform(X[tr]), y[tr])
    pred[te] = m.predict(sc.transform(X[te]))
print('Kiểm chéo 5 phần theo từ: %.1f%%' % (100 * (pred == y).mean()), {t: round(float((pred == y)[y == t].mean()), 2) for t in [1, 2, 3, 4]})
sc = StandardScaler().fit(X); m = LogisticRegression(C=3, max_iter=5000).fit(sc.transform(X), y)
W = m.coef_ / sc.scale_; B = m.intercept_ - (m.coef_ * sc.mean_ / sc.scale_).sum(1)
print('const MODEL = { w: %s, b: %s };' % (json.dumps(np.round(W, 4).tolist()), json.dumps(np.round(B, 4).tolist())))
