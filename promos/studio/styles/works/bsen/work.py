"""P01-A 人間研究ラジオ：B専は、本当にいるのか？（2026-12-28 12:00、Claude Code）"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "B専は、本当にいるのか？"
CONF = dict(pace=6.8, tail=1.4)
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "整形もせず、顔が、よくなっていく。そんな事件が起きております。", "urgent newsflash, straight-faced surprise, stress the first five words", True),
 ("b", "通報者の友人は、周りが首をかしげる相手に夢中。B専の疑いです。", "reporting a case, comic suspicion at the end", True),
 ("c", "調べますと、人と人の、顔の好みが重なるのは、およそ半分。", "reporting a curious fact, stress half", True),
 ("d", "しかも、知り合うほど、意見はますます割れていきます。", "leaning in, building", True),
 ("e", "卒業アルバムの研究では、好きだった同級生ほど、美しいと採点。", "playful reveal", True),
 ("f", "写真しか知らない人は、そうは採点しませんでした。", "dry aside", False),
 ("g", "つまり答えは、知るほど、その顔が、自分だけの顔になるから。", "clear, conclusive, warm", True),
 ("h", "誰もが、誰かから見れば、B専でございます。", "solemn verdict with a smile", True),
 ("i", "あなたの顔も、どこかで、よくなっている最中です。", "gentle irony, a smile in the voice", True)]
SAY = {"b": "通報者の友人は、周りが首をかしげる相手に夢中。びいせんの疑いです。", "h": "誰もが、誰かから見れば、びいせんでございます。"}


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    lock = q(kw("a", "顔が")); w0 = kw("a", "よくなって")
    stars = [q(w0, 4) + i * b / 2 for i in range(4)]                                          # 同じ顔の下の星が一つずつ増える
    bsen = q(kw("b", "B専"))
    half = q(kw("c", "およそ半分")); A = [q(c[2] + .1) + i * b / 4 for i in range(4)]; B = [q(kw("c", "重なる")) + i * b / 4 for i in range(4)]
    split = [q(kw("d", "意見")) + i * b / 4 for i in range(7)]
    up = [q(kw("e", "好きだった")) + i * b / 2 for i in range(4)]
    flat = q(T.f - .05); ans = q(kw("g", "自分だけ")); frames = [q(c[5] + .2) + i * b / 2 for i in range(4)]
    tags = [q(kw("h", "誰もが")) + i * b / 4 for i in range(5)]; verdict = q(kw("h", "B専"))
    again = [q(kw("i", "どこかで")) + i * b / 2 for i in range(4)]
    return dict(lock=lock, dial_pass=[lock * f for f in (.2, .45, .7)], stars=stars, bsen=bsen, walk=[(q(c[1] + .05) + i * .18, q(c[1] + .05) + i * .18 + .5) for i in range(5)],
                half=half, pickA=A, pickB=B, split=split, up=up, flat=flat, answer=ans, frames=frames, tags=tags, verdict=verdict, again=again,
                page=[(c[i] - .32, c[i] + .22) for i in (1, 3, 5, 7)], curl=[(c[i] - .16, c[i] + .36) for i in (2, 4, 6)])
