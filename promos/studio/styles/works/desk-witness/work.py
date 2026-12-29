"""P03-C。机の二つの打音を、会議室の再現と巻き戻しで照合する。"""

STYLE, FILM, VAR = "P03", "P03-queue", "C"
TITLE = "あなたが「同族嫌悪」をしてしまう理由"
GATE = True

LINES = [
    ("a", "机が、証言した。", "flat, quick, no lead-in", True),
    ("b", "会議室。あいつ、すぐ机をたたくんです。さっきまで静かだった男が訴えた。言い終えると、自分も机をたたいた。", "factual, a brief pause after the quoted speech", True),
    ("c", "ある実験で、参加者に、怒りをため込む傾向が強いか弱いかを伝えた。", "plain and brisk", True),
    ("d", "そのあと、手がかりの少ない、よく知らない人を評価してもらった。", "neutral and connected", True),
    ("e", "強いと言われた人は、弱いと言われた人より、相手を怒りっぽいと見た。", "stress the comparison without extra pauses", True),
    ("f", "自分で認めたくない癖が、人の中では目につくことがある。これが投影だ。", "quiet factual conclusion, clear articulation", True),
    ("g", "では確認する。最初の映像で、机をたたいたのは、誰だ。", "interrogation, no drawn-out pauses", True),
    ("h", "二人ともだ。机は覚えていた。", "very dry, final", False),
]
SAY = {"f": "自分で認めたくないくせが、人の中では目につくことがある。これがとうえいだ。"}


def events(T):
    return dict(
        testify=T.kw("a", "証言"),
        accused=T.kw("b", "たたく"),
        accuser=T.kw("b", "たたいた"),
        feedback=T.kw("c", "強い"),
        inspect=T.kw("d", "評価"),
        judgment=T.kw("e", "怒りっぽい"),
        projection=T.kw("f", "投影"),
        rewind=T.kw("g", "最初"),
        answer=T.kw("h", "二人"),
        recall=T.kw("h", "覚えて"),
    )
