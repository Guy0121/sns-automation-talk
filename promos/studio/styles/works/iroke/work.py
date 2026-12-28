"""R03-A 心理・哲学のビジュアルメタファー：色気とは、なにか？（2026-12-29 12:00、Claude Code）"""
STYLE, FILM, VAR = "R03", "R03-queue", "A"
TITLE = "色気とは、なにか？"
GATE = True      # 言葉の合間の息の音を下げる（聞き取り検査の指摘）
CONF = dict(pace=5.6, gap=.3, maxpause=.36, tail=1.4)
READ = "\n（「色気」は「いろけ」）"
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "色気の正体は、体ではなく、距離です。", "warm, close, stating a quiet truth, stress the word distance", True),
 ("b", "ある哲学者は考えました。ぎりぎりまで近づいて、重ならないこと。", "gentle, thoughtful", True),
 ("c", "二人が完全に重なって、緊張がほどけると、色気も消えてしまう。", "slowing, the last words cold and small", True),
 ("d", "ある女子学生の実験でも、似たことが起きました。", "plain, a little curious", True),
 ("e", "好きだと分かる相手より、分からない相手に、惹かれたのです。", "a soft reveal", True),
 ("f", "分からないから、何度も、考えてしまう。", "intimate, lingering", True),
 ("g", "つまり色気は、見せる量ではなく、残した距離、かもしれません。", "tender, conclusive, steady", True),
 ("h", "最後の一歩は、まだ、あなたの中に。", "soft, hopeful, unresolved", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; n = lambda a, z, s: [round(a + i * s, 4) for i in range(max(0, int((z - a) / s + .01)))]
    half = [q(c[1] + .35) + i * b for i in range(5)]; half = [t for t in half if t < c[2] - .3]
    return dict(light=q(kw("a", "距離")), near=[(q(c[1] + .1), q(kw("b", "重ならない")))], half=half, merge=[(q(c[2] + .2), q(kw("c", "重な") + .3))], out=q(kw("c", "消え")),
                cards=[q(c[3] + .15), q(c[3] + .15) + b / 2], turn=q(kw("e", "分からない")), think=n(q(c[5] + .2), c[6] - .2, b / 2),
                answer=q(kw("g", "残した")), arrive=q(kw("g", "距離")), step=[q(c[7] + .15, 4) + i * b / 4 for i in range(6)], last=q(kw("h", "あなた")))
