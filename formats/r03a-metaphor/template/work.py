"""R03-A 心理・哲学のビジュアルメタファー：題名（日付）。★ひな形。台本はダミー。全部の行を書き換える"""
STYLE, FILM, VAR = "R03", "R03-queue", "A"
TITLE = "題名（端的な問い）"
CONF = dict(pace=5.6, gap=.3, maxpause=.36, tail=1.4)      # 詩の朗読：遅め、間は長め
# (id, 文, 一文ごとの演技の指示（英語）, 新しい場面か)。文を変えたら、下の events の語も必ず合わせる
LINES = [
 ("a", "となりにいても、心は、ひとりになる。", "warm, close, stating a quiet truth", True),
 ("b", "三人で、灯りを、回している場面です。", "gentle, simple", True),
 ("c", "はじめは届いた灯りが、ふいに、来なくなる。", "slowing, the last words cold and small", True),
 ("d", "すると、足場も、色も、輪郭も、薄れていく。", "fading a little with each word", True),
 ("e", "その寒さは、だれかを探す、合図だと、考えられています。", "tender, explaining, steady", True),
 ("f", "だから、寒いのは、弱いからでは、ありません。", "warm reassurance", False),
 ("g", "次の灯りは、となりの、だれかへ。", "soft, hopeful, unresolved", True)]


def events(T):
    """絵と音が共有する時刻。T.kw(行, 語)＝その語を言う瞬間、T.q()＝半拍に寄せる、T.cuts[i]＝場面の頭、T.beat＝1 拍"""
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; n = lambda a, z, s: [round(a + i * s, 4) for i in range(max(0, int((z - a) / s + .01)))]; no = kw("c", "ふいに") - .1
    return dict(alone=q(kw("a", "ひとり")), ring=n(q(c[1] + .15), c[2] - .3, b), last_in=q(c[2] + .1), skip=n(q(no) + b, c[3] - .2, b), cold=[(no, no + 1.6)], fade3=[q(kw("d", w)) for w in ("足場", "色", "輪郭")],
                bell=n(q(c[4] + b), T.f - .1, b), sign=q(kw("e", "合図")), whole=[(T.f, T.f1)], give=[(q(T.g), q(kw("g", "だれか")))], arrive=q(kw("g", "だれか")))
