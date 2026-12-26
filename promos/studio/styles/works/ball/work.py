"""R03-A 心理・哲学のビジュアルメタファー：無視されると、なぜあんなに痛いのか（2026-12-26 追加分）"""
STYLE, FILM, VAR = "R03", "R03-queue", "A"
TITLE = "無視されると、なぜあんなに痛いのか"
CONF = dict(pace=5.6, gap=.3, maxpause=.36, tail=1.4)
READ = "\n（「球」は「たま」、「無視」は「むし」）"
LINES = [
 ("a", "相手が機械でも、無視されると、心は痛む。", "warm, close, stating a quiet truth", True),
 ("b", "画面の中で、三人で、球を回す実験です。", "gentle, simple", True),
 ("c", "はじめは届いた球が、ふいに、あなたにだけ、来なくなる。", "slowing, the last words cold and small", True),
 ("d", "それだけで、居場所も、自信も、ここにいる意味も、薄れていく。", "fading a little with each word", True),
 ("e", "相手は人ではない、と聞かされていても、同じでした。", "plain, a little surprised", True),
 ("f", "嫌いな人たちに外されても、やはり、痛い。", "low, honest", False),
 ("g", "その痛みは、ひとりになる前に鳴る警報だと、考えられています。", "tender, explaining, steady", True),
 ("h", "だから、痛むのは、弱いからでは、ありません。", "warm reassurance", False),
 ("i", "次の球は、となりの、だれかへ。", "soft, hopeful, unresolved", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; n = lambda a, z, s: [round(a + i * s, 4) for i in range(max(0, int((z - a) / s + .01)))]; no = kw("c", "ふいに") - .1
    return dict(toss=n(q(c[0] + .1), c[1] - .3, b), ring=n(q(c[1] + .15), c[2] - .3, b), last_in=q(c[2] + .1), warm=n(q(c[2] + .1), no, b), skip=n(q(no) + b, c[3] - .2, b), cold=[(no, no + 1.6)], fade3=[q(kw("d", w)) for w in ("居場所", "自信", "意味")],
                machine=q(kw("e", "人ではない")), same=q(kw("e", "同じ")), thorn=q(T.f - .1), hurt=q(kw("f", "痛い")), bell=n(q(kw("g", "鳴る")), T.h - .1, b), alarm=q(kw("g", "警報")), lights=[(kw("g", "ひとりに"), T.g1)], calm=q(kw("h", "弱い")), whole=[(T.h, T.h1)], give=[(q(T.i), q(kw("i", "だれか")))], arrive=q(kw("i", "だれか")))
