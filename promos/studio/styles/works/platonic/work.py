"""R03-A 心理・哲学のビジュアルメタファー：プラトニックラブとは、なにか？（2026-12-31 12:00、Claude Code）"""
STYLE, FILM, VAR = "R03", "R03-queue", "A"
TITLE = "プラトニックラブとは、なにか？"
GATE = True      # 言葉の合間の息の音を下げる
CONF = dict(pace=5.6, gap=.3, maxpause=.36, tail=1.4)
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "プラトニックラブの元の話は、美しい体への恋から、始まります。", "warm, close, stating a quiet surprise, stress the words beautiful body", True),
 ("b", "それは、一段ずつ上る、はしごの話。", "gentle, inviting", True),
 ("c", "一段目は、たった一人の、美しい体に恋をすること。", "intimate, slow", True),
 ("d", "やがて、どの体も美しいと気づき、次は、心に惹かれる。", "gently rising, a little wonder", True),
 ("e", "さらに上ると、人の営み、学び、そして、美しさそのもの。", "building, each item a step higher, open on the last", True),
 ("f", "上るほど、一人の体への熱は、小さく思えてきます。", "softly, looking back", True),
 ("g", "つまり、体で止まる恋ではなく、体から、その先へ行く恋。", "tender, conclusive, steady", True),
 ("h", "あなたの恋は、いま、何段目でしょう。", "soft, hopeful, unresolved", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    cross = q(kw("a", "美しい体"))
    rails = [q(c[0] + .15) + i * b / 4 for i in range(6)]                                     # はしごの段が下から現れる
    up = [q(kw("c", "一段目")), q(kw("d", "どの体")), q(kw("d", "心")), q(kw("e", "営み")), q(kw("e", "学び")), q(kw("e", "美しさ"))]   # 一段ずつ上る時刻
    return dict(cross=cross, rails=rails, up=up, small=q(kw("f", "小さく")), stop=q(kw("g", "止まる")), go=q(kw("g", "先へ")), ask=q(kw("h", "何段目")))
