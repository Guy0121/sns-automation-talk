"""P01-A 人間研究ラジオ：題名（日付）。★ひな形。台本はダミー（数字も本物ではない）。全部の行を書き換える"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "題名（端的な問い）"
# (id, 文, 一文ごとの演技の指示（英語）, 新しい場面か)。文を変えたら、下の events の語（T.kw の 2 つ目）も必ず合わせる
LINES = [
 ("a", "皆さまは、ここで、意外な結論を聞かされます。", "bold opening statement, amused, straight to the listener", True),
 ("b", "ある調査で、人を並べて尋ねますと、九割が、同じ答えを選びました。", "reporting a curious fact, stress the number", True),
 ("c", "はて。それでは、席の数が、足りません。", "puzzled, comic doubt", True),
 ("d", "見ているのは、ご自分のことばかり。他人は、数に入っておりません。", "explaining, leaning in", True),
 ("e", "その証拠に、条件を変えますと、今度は、逆の側へ動きます。", "playful reveal, voice sinking at the end", True),
 ("f", "つまり答えは、ここに、一文で言い切ります。", "clear, conclusive, weighty", True),
 ("g", "お聴きのあなたも、ええ、もちろん、その一人でございます。", "gentle irony, a smile in the voice", True)]


def events(T):
    """絵と音が共有する時刻。T.kw(行, 語)＝その語を言う瞬間、T.q()＝半拍に寄せる、T.cuts[i]＝場面の頭、T.beat＝1 拍"""
    c, q, kw = T.cuts, T.q, T.kw; lock = q(kw("a", "意外")); big = q(kw("b", "九割")); w0 = kw("b", "人を"); short = q(kw("c", "足りません")); turn = q(kw("e", "今度は"))
    return dict(lock=lock, dial_pass=[lock * f for f in (.2, .45, .7)],                                   # 冒頭：局を探す音が合う瞬間
                walk=[(w0 + (big - w0) * i / 14 - .45, w0 + (big - w0) * i / 14 + .25) for i in range(14)], big=big,
                short=short, others=[q(kw("d", "他人")) + i * T.beat / 4 for i in range(8)], slide=[(turn, turn + 1.3)], low=q(kw("e", "逆の")),
                answer=q(kw("f", "一文")), lift=[q(kw("f", "一文")) + (i + 1) * T.beat / 2 for i in range(4)], you=q(kw("g", "もちろん")),
                page=[(c[i] - .32, c[i] + .22) for i in (1, 3, 5)], curl=[(c[i] - .16, c[i] + .36) for i in (2, 4, 6)])
