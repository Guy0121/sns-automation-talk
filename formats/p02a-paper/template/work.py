"""P02-A 紙面が動く心理学：題名（日付）。★ひな形。台本はダミー（数字も本物ではない）。全部の行を書き換える"""
STYLE, FILM, VAR = "P02", "P02-queue", "A"
TITLE = "題名（端的な問い）"
CONF = dict(pace=6.9)
# (id, 文, 一文ごとの演技の指示（英語）, 新しい場面か)。文を変えたら、下の events の語も必ず合わせる
LINES = [
 ("a", "札を替えたら、三割多く、選ばれた。", "confident hook, punch on the last word", True),
 ("b", "同じ品の、札だけを、貼り替えた実験です。", "brisk, factual", True),
 ("c", "真ん中の札は伸びた。ところが、右の札では、増えなかった。", "sharp turn, then stress the last word", True),
 ("d", "理由は一つ。人は、目立つ所から、先に見る。", "crisp, explaining", True),
 ("e", "見慣れるうちに、目印として、頭にたまっていくと考えられています。", "as if letting someone in on a trick", True),
 ("f", "つまり答えは、中身より先に、形で選んでいるから。", "verdict, clear and firm", True),
 ("g", "次に選ぶときは、札を隠して、見比べてみて。", "friendly dry punchline", True)]


def events(T):
    """絵と音が共有する時刻。T.kw(行, 語)＝その語を言う瞬間、T.q()＝半拍に寄せる、T.cuts[i]＝場面の頭、T.beat＝1 拍"""
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; more = q(kw("a", "三割")); L0, L1 = kw("e", "見慣れる") - .1, T.e1 - .6
    return dict(flip=q(.55), more=more, sold=[more + i * b / 2 for i in range(4)], stick=q(kw("b", "貼り")), stack=[q(c[2] + b * .5) + i * b / 4 for i in range(7)], stack3=[q(kw("c", "増えな"), 4) + i * b / 4 for i in range(3)], hot=q(kw("c", "伸びた")),
                read=[(q(kw("d", "人は")), q(kw("d", "先に")) + b)], first=q(kw("d", "先に")), learn=[q(L0 + (L1 - L0) * i / 6, 4) for i in range(7)], mean=q(kw("e", "目印")),
                cover=q(kw("f", "中身")), answer=q(kw("f", "形で")), hide=q(kw("g", "隠して")),
                tear=[(c[i] - .26, c[i] + .24) for i in (1, 3, 5)], turn=[(c[i] - .28, c[i] + .30) for i in (2, 4, 6)])
