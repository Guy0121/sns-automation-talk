"""P02-A 紙面が動く心理学：なぜ、値上げしたら売れたのか（2026-12-27）"""
STYLE, FILM, VAR = "P02", "P02-queue", "A"
TITLE = "なぜ、値上げしたら売れたのか"
CONF = dict(pace=6.9)
LINES = [
 ("a", "値上げしたら、三割多く、売れた。", "confident hook, punch on the last word", True),
 ("b", "アメリカの通販で、三十四ドルの服を、三十九ドルにした実験です。", "brisk, factual", True),
 ("c", "ところが、四十四ドルでは増えなかった。効いたのは、九で終わる値段。", "sharp turn, then stress the number nine", True),
 ("d", "理由は二つ。まず人は、値段を左から読む。", "crisp, explaining", True),
 ("e", "三ドルと、二ドル九十九セント。一セントの差が、二十セント分以上に響いた。", "building, surprised at the size", False),
 ("f", "そして九は、お買い得の目印。見慣れるうちに、覚えたと考えられています。", "as if letting someone in on a trick", True),
 ("g", "だから、初めて見る品ほど、よく効く。", "quick, knowing", False),
 ("h", "つまり答えは、中身より先に、数字の形で、安いと感じるから。", "verdict, clear and firm", True),
 ("i", "次の九百八十円は、千円と読んでみて。", "friendly dry punchline", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; more = q(kw("a", "三割")); stick = q(kw("b", "三十九")); one, tw = q(kw("e", "一セント")), q(kw("e", "二十セント")); lr = [q(c[2] + b * .5) + i * b / 4 for i in range(7)]; r4 = [q(kw("c", "増えなかった"), 4) + i * b / 4 for i in range(3)]
    fr = q(T.g - .12); L0, L1 = kw("f", "見慣れる") - .1, T.f1 - .5
    return dict(flip=q(.55), more=more, sold=[more + i * b / 2 for i in range(4)], stick=stick, stack=lr, stack4=r4, card4=q(kw("c", "四十四")), nine=q(kw("c", "九で")), read=[(q(kw("d", "まず")), q(kw("d", "左から")) + b)], left=q(kw("d", "左から")),
                three=q(kw("e", "三ドル")), two=q(kw("e", "二ドル")), cent=one, coin=[tw + i * b / 8 for i in range(20)], mark=q(kw("f", "九は")), mean=q(kw("f", "お買い得")), learn=[q(L0 + (L1 - L0) * i / 6, 4) for i in range(7)], fresh=fr, up=q(kw("g", "よく")), cover=q(kw("h", "数字")), answer=q(kw("h", "安い")), yen=q(kw("i", "千円")),
                tear=[(c[1] - .26, c[1] + .24), (c[3] - .26, c[3] + .24), (c[6] - .26, c[6] + .24)], turn=[(c[2] - .28, c[2] + .30), (c[4] - .28, c[4] + .30), (c[5] - .28, c[5] + .30)])
