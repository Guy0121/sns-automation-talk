"""P01-A 人間研究ラジオ：なぜ、自分だけは平均より上だと思うのか（2026-12-26）"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "なぜ、自分だけは平均より上だと思うのか"
# (id, 文, 演技)。scene=True の行から新しい場面（場面の頭は拍の頭）
LINES = [
 ("a", "あなたは、ご自分を、平均より上だと思っておいでです。", "bold opening statement, amused, straight to the listener", True),
 ("b", "ある調査で、運転の腕前を尋ねますと、九割を超える学生が、真ん中より上だと答えました。", "reporting a curious fact, stress the number", True),
 ("c", "はて。九割が上では、どうにも勘定が合いません。", "puzzled, comic doubt", True),
 ("d", "人が腕前を比べるとき、見ているのは、ご自分の出来ばかり。", "explaining, leaning in", True),
 ("e", "運転はできる。だから自分は上。皆さまもできることは、お忘れです。", "mock pride, then a dry aside", False),
 ("f", "その証拠に、難しい芸当を尋ねますと、今度は、自分は下だと申します。", "playful reveal, voice sinking at the end", True),
 ("g", "つまり答えは、自惚れというより、他人を勘定に入れ忘れるから。", "clear, conclusive, weighty", True),
 ("h", "お聴きのあなたは、ええ、もちろん、平均より上でございましょう。", "gentle irony, a smile in the voice", True)]


def events(T):
    b = T.beat; lock = T.q(T.kw("a", "平均")); c = T.cuts; w0 = T.kw("b", "運転"); w1 = T.kw("b", "九割") - .1; hit = T.q(T.kw("b", "九割")); nm = T.q(T.kw("c", "勘定")); up = T.q(T.kw("e", "自分は上")); all_ = T.q(T.kw("e", "皆さま")); fall = T.q(T.kw("f", "今度は")); ans = T.q(T.kw("g", "他人")); clk = T.q(T.kw("g", "入れ忘れる"))
    return dict(dial_pass=[lock * f for f in (.2, .45, .7)], lock=lock, page=[(c[1] - .32, c[1] + .22), (c[4] - .1, c[4] + .42)], curl=[(c[2] - .16, c[2] + .36), (c[5] - .16, c[5] + .36)],
                walk=[(w0 + (w1 - w0) * i / 15 - .45, w0 + (w1 - w0) * i / 15 + .25) for i in range(15)], big=hit, small=T.q(T.kw("b", "真ん中")), needle=[(T.kw("c", "九割"), nm)], needle_max=nm, seal=T.q(T.end("c", "勘定") + b * .5),
                dark=c[3], spot=T.q(c[3] + b * .75), wheel=T.q(T.kw("e", "運転")), podium=[(up, up + .3)], lights=[all_ + i * b / 4 for i in range(6)],
                ball=[T.kw("f", "難しい") + i * b / 2 for i in range(max(2, int((fall - T.kw("f", "難しい")) / (b / 2))))], drop=[fall + i * .11 for i in range(5)], slide=[(fall, T.q(T.kw("f", "自分は下")) + .1)], low=T.q(T.kw("f", "自分は下")),
                strike=T.q(T.kw("g", "より")), answer=ans, bead=[clk + i * b / 4 for i in range(8)], pull=[(c[6] - .1, c[6] + .9)], line2=T.q(T.kw("h", "平均")), onair=T.kw("h", "ええ"))
