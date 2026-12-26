"""R04-C 素朴な落書きと乾いた笑い（昔話のおばあさん）：なぜ、損してまで意地を張るのか"""
STYLE, FILM, VAR = "R04", "R04-queue", "C"
TITLE = "なぜ、損してまで意地を張るのか"
CONF = dict(pace=6.3, gap=.26)
PAUSE = {"f": .3, "g": .5}
LINES = [
 ("a", "もらえば得なのに、半分の人が、断ったそうな。", "folk-tale opening, delighted by the oddness", True),
 ("b", "いまの世の、実験の話じゃ。", "twinkling, confiding", False),
 ("c", "小判が十枚。ひとりが分け方を決め、もうひとりは、受けるか、断るか。", "telling the rules of an old tale", True),
 ("d", "断れば、ふたりとも、一枚ももらえん。", "warning, amused", False),
 ("e", "さて、八枚と二枚では、どうなる。", "teasing question", True),
 ("f", "断る人が、およそ半分。一枚も、もらえんのにのう。", "delighted reveal, then a soft chuckle", True),
 ("g", "人は、二枚の損より、不公平が、がまんならんのじゃ。", "wise, firm", True),
 ("h", "分ける人も、わかっておる。平均で四枚、さし出すそうな。", "knowing, amused", True),
 ("i", "意地があるから、ずるい人が、減るのかもしれんのう。", "warm, musing, chuckling at the end", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; sp = q(kw("e", "八枚")); no = q(kw("f", "断る")); L = kw("h", "四枚")
    return dict(push=q(kw("a", "断った")), show=q(T.b), coin=[q(c[1] + b * .25, 4) + i * b / 4 for i in range(10)], cut=q(kw("c", "決め")), choose=[q(kw("c", "受けるか")), q(kw("c", "断るか"))], zero=q(kw("d", "一枚")), split8=[sp - b * .5 + i * b / 8 for i in range(8)], split2=[q(kw("e", "二枚")) + i * b / 4 for i in range(2)],
                no=[no + i * b / 4 for i in range(5)], half=q(kw("f", "半分")), empty=q(kw("f", "もらえん")), loss=q(kw("g", "二枚")), heavy=q(kw("g", "不公平")), stamp=q(kw("g", "がまん")), sweat=q(kw("h", "わかって")), give=[q(L, 4) + i * b / 4 for i in range(4)], sit=c[-1], fewer=q(kw("i", "減る")), bow=q(T.i1 + .1))
